import streamlit as st
import pandas as pd
import plotly.express as px

st.set_page_config(page_title="TikTok Shop 财务分析", layout="wide")

COST_MAP = {'KT-02': 30000, 'KT-T006': 28000, 'KT-T99': 34000, 'KT-08': 30000, 'KT-168': 38000}
PRINT_PACK_COST = 7000

def extract_kt(sku):
    if pd.isna(sku): return None
    sku = str(sku)
    if '&' in sku: sku = sku.split('&')[1]
    for kt in ['KT-T006', 'KT-T99', 'KT-168', 'KT-02', 'KT-08']:
        if kt in sku: return kt
    return None

def parse_orders(df):
    df.columns = df.columns.str.strip()
    required = ['Order ID', 'SKU', 'Quantity', 'SKU Subtotal After Discount', 'Order Status', 'Order Refund Amount']
    for col in required:
        if col not in df.columns:
            st.error(f"订单表缺少列: {col}")
            return None
    df['KT'] = df['SKU'].apply(extract_kt)
    df['单件成本'] = df['KT'].map(COST_MAP).fillna(0) + PRINT_PACK_COST
    df['总成本'] = df['单件成本'] * df['Quantity']
    df['完成订单'] = (df['Order Status'] == 'Completed').astype(int)
    df['退款订单'] = ((df['Order Refund Amount'] > 0) | (df['Order Status'] == 'Refunded')).astype(int)
    return df

def parse_ads(df):
    df.columns = df.columns.str.strip()
    required = ['Order ID', 'Video', 'Spend', 'Impressions', 'Clicks', 'Orders', 'GMV', 'Status']
    for col in required:
        if col not in df.columns:
            st.error(f"广告表缺少列: {col}")
            return None
    df['CTR'] = df['Clicks'] / df['Impressions'].replace(0, 1)
    df['CVR'] = df['Orders'] / df['Clicks'].replace(0, 1)
    df['CPM'] = df['Spend'] / df['Impressions'].replace(0, 1) * 1000
    df['CPC'] = df['Spend'] / df['Clicks'].replace(0, 1)
    df['CPA'] = df['Spend'] / df['Orders'].replace(0, 1)
    df['实际ROI'] = df['GMV'] / df['Spend'].replace(0, 1)
    return df

def calc_subsidy(row, target_roi):
    if row['Orders'] >= 20:
        target_spend = row['GMV'] / (target_roi * 0.9)
        return min(row['Spend'], target_spend)
    return row['Spend']

def analyze(orders_df, ads_df, target_roi):
    ads_df['补贴后花费'] = ads_df.apply(lambda r: calc_subsidy(r, target_roi), axis=1)
    ads_df['补贴后ROI'] = ads_df['GMV'] / ads_df['补贴后花费'].replace(0, 1)
    ads_df['状态'] = ads_df['Orders'].apply(lambda x: '安全区(≥20单)' if x >= 20 else '高风险(<20单)')
    ads_df['素材判断'] = ads_df.apply(lambda r: '爆款素材' if r['CTR'] > 0.02 and r['CVR'] > 0.05 else ('产品/价格问题' if r['CTR'] > 0.02 else '素材问题'), axis=1)

    merged = orders_df.merge(ads_df[['Order ID', 'Video', 'Spend', '补贴后花费']], on='Order ID', how='left')
    merged['补贴后花费'] = merged['补贴后花费'].fillna(0)

    sku_agg = merged.groupby('KT').agg({
        'Quantity': 'sum',
        'SKU Subtotal After Discount': 'sum',
        '总成本': 'sum',
        '补贴后花费': 'sum',
        '完成订单': 'sum',
        '退款订单': 'sum',
        'Order ID': 'count'
    }).reset_index()
    sku_agg.rename(columns={'Order ID': '总订单', 'SKU Subtotal After Discount': '销售额', '补贴后花费': '广告费用', 'Quantity': '销量', '总成本': '成本'}, inplace=True)
    sku_agg['毛利'] = sku_agg['销售额'] - sku_agg['广告费用'] - sku_agg['成本']
    sku_agg['毛利率'] = sku_agg['毛利'] / sku_agg['销售额'].replace(0, 1)
    sku_agg['ROI'] = sku_agg['销售额'] / sku_agg['广告费用'].replace(0, 1)
    sku_agg['退货率'] = sku_agg['退款订单'] / sku_agg['总订单'].replace(0, 1)
    sku_agg['标记'] = sku_agg.apply(lambda r: '爆款' if r['毛利'] > 0 and r['销量'] > 50 else ('假爆款' if r['销量'] > 50 and r['毛利'] <= 0 else ('亏损款' if r['毛利'] < 0 else '正常')), axis=1)

    return ads_df, sku_agg

def generate_suggestions(ads_df, sku_df):
    suggestions = []
    safe = ads_df[ads_df['Orders'] >= 20]
    if len(safe) > 0: suggestions.append(f"✅ {len(safe)} 个视频已达20单，可继续放量")
    profit_sku = sku_df[sku_df['毛利'] > 0]
    if len(profit_sku) > 0: suggestions.append(f"💰 {len(profit_sku)} 个版型毛利为正，可加预算")
    loss_sku = sku_df[sku_df['毛利'] < 0]
    if len(loss_sku) > 0: suggestions.append(f"❌ {len(loss_sku)} 个版型亏损，需调整或停止")
    high_ctr_low_cvr = ads_df[(ads_df['CTR'] > 0.02) & (ads_df['CVR'] < 0.05)]
    if len(high_ctr_low_cvr) > 0: suggestions.append(f"🔍 {len(high_ctr_low_cvr)} 个视频高CTR低CVR，需优化产品/价格")
    return suggestions

st.title("🛍️ TikTok Shop 财务分析系统")

col1, col2 = st.columns(2)
with col1:
    orders_file = st.file_uploader("上传订单表 (Order Excel)", type=['xlsx', 'xls'])
with col2:
    ads_file = st.file_uploader("上传广告表 (Ads Excel)", type=['xlsx', 'xls'])

target_roi = st.number_input("目标ROI", value=10.0, min_value=1.0, step=0.5)

if orders_file and ads_file:
    orders_df = parse_orders(pd.read_excel(orders_file))
    ads_df = parse_ads(pd.read_excel(ads_file))

    if orders_df is not None and ads_df is not None:
        ads_result, sku_result = analyze(orders_df, ads_df, target_roi)

        st.header("📊 总览")
        col1, col2, col3, col4, col5 = st.columns(5)
        col1.metric("总销售额", f"${sku_result['销售额'].sum():,.0f}")
        col2.metric("完成订单", f"{sku_result['完成订单'].sum():,.0f} / {sku_result['总订单'].sum():,.0f}")
        col3.metric("广告总花费", f"${sku_result['广告费用'].sum():,.0f}")
        col4.metric("总成本", f"${sku_result['成本'].sum():,.0f}")
        col5.metric("总毛利", f"${sku_result['毛利'].sum():,.0f}")

        st.header("🎯 决策建议")
        for s in generate_suggestions(ads_result, sku_result):
            st.write(s)

        st.header("📹 广告分析（视频级）")
        st.dataframe(ads_result[['Video', 'Spend', '补贴后花费', 'Impressions', 'Clicks', 'Orders', 'GMV', 'CTR', 'CVR', 'CPM', 'CPC', 'CPA', '实际ROI', '补贴后ROI', '状态', '素材判断']].style.format({'Spend': '${:,.2f}', '补贴后花费': '${:,.2f}', 'GMV': '${:,.2f}', 'CTR': '{:.2%}', 'CVR': '{:.2%}', 'CPM': '${:.2f}', 'CPC': '${:.2f}', 'CPA': '${:.2f}', '实际ROI': '{:.2f}', '补贴后ROI': '{:.2f}'}), use_container_width=True)

        st.header("📦 SKU（版型）分析")
        st.dataframe(sku_result[['KT', '销量', '总订单', '完成订单', '退款订单', '退货率', '销售额', '成本', '广告费用', '毛利', '毛利率', 'ROI', '标记']].style.format({'销售额': '${:,.2f}', '成本': '${:,.2f}', '广告费用': '${:,.2f}', '毛利': '${:,.2f}', '毛利率': '{:.2%}', 'ROI': '{:.2f}', '退货率': '{:.2%}'}), use_container_width=True)

        fig = px.bar(sku_result, x='KT', y='毛利', color='标记', title='版型毛利分布')
        st.plotly_chart(fig, use_container_width=True)

        st.header("🔎 素材异常筛选")

        zero_cost_with_orders = ads_result[(ads_result['Spend'] == 0) & (ads_result['Orders'] > 0)]
        st.subheader("消耗为0但有出单的素材")
        if len(zero_cost_with_orders) > 0:
            st.dataframe(zero_cost_with_orders[['Video', 'Spend', 'Orders', 'GMV', 'Status']], use_container_width=True)
        else:
            st.info("无消耗为0但有出单的素材")

        learning_high_ctr = ads_result[(ads_result['Status'].str.contains('Learning', case=False, na=False)) & (ads_result['CTR'] > 0.03)]
        st.subheader("Learning状态且CTR>3%的素材")
        if len(learning_high_ctr) > 0:
            st.dataframe(learning_high_ctr[['Video', 'Status', 'Spend', 'Impressions', 'Clicks', 'Orders', 'CTR', 'CVR']].style.format({'CTR': '{:.2%}', 'CVR': '{:.2%}', 'Spend': '${:,.2f}'}), use_container_width=True)
        else:
            st.info("无Learning状态且CTR>3%的素材")

        st.header("📈 Product Ad 点击率分析")

        high_spend_low_roi = ads_result[(ads_result['Spend'] > 0) & (ads_result['实际ROI'] < 2)]
        st.subheader("高消耗低ROI素材（ROI<2）")
        if len(high_spend_low_roi) > 0:
            st.dataframe(high_spend_low_roi[['Video', 'Status', 'Spend', 'Orders', 'GMV', 'CTR', 'CVR', '实际ROI', '素材判断']].style.format({
                'Spend': '${:,.2f}', 'GMV': '${:,.2f}', 'CTR': '{:.2%}', 'CVR': '{:.2%}', '实际ROI': '{:.2f}'
            }), use_container_width=True)
        else:
            st.info("无高消耗低ROI素材")

        high_ctr_no_convert = ads_result[(ads_result['CTR'] > 0.03) & (ads_result['CVR'] < 0.02)]
        st.subheader("高点击率低转化素材（CTR>3% & CVR<2%）")
        if len(high_ctr_no_convert) > 0:
            st.dataframe(high_ctr_no_convert[['Video', 'Status', 'Spend', 'Impressions', 'Clicks', 'Orders', 'CTR', 'CVR', 'CPC']].style.format({
                'Spend': '${:,.2f}', 'CTR': '{:.2%}', 'CVR': '{:.2%}', 'CPC': '${:.2f}'
            }), use_container_width=True)
        else:
            st.info("无高点击率低转化素材")

        top_performers = ads_result[(ads_result['CTR'] > 0.03) & (ads_result['CVR'] > 0.05) & (ads_result['Orders'] >= 5)]
        st.subheader("优质素材（CTR>3% & CVR>5% & 订单≥5）")
        if len(top_performers) > 0:
            st.dataframe(top_performers[['Video', 'Status', 'Spend', 'Orders', 'GMV', 'CTR', 'CVR', '实际ROI', '素材判断']].style.format({
                'Spend': '${:,.2f}', 'GMV': '${:,.2f}', 'CTR': '{:.2%}', 'CVR': '{:.2%}', '实际ROI': '{:.2f}'
            }), use_container_width=True)
        else:
            st.info("无符合条件的优质素材")

        st.header("📥 导出报表")
        import io
        buffer = io.BytesIO()
        with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
            ads_result.to_excel(writer, sheet_name='广告分析', index=False)
            sku_result.to_excel(writer, sheet_name='版型分析', index=False)
            if len(zero_cost_with_orders) > 0:
                zero_cost_with_orders.to_excel(writer, sheet_name='零消耗有出单', index=False)
            if len(learning_high_ctr) > 0:
                learning_high_ctr.to_excel(writer, sheet_name='Learning高CTR', index=False)
            if len(high_spend_low_roi) > 0:
                high_spend_low_roi.to_excel(writer, sheet_name='高消耗低ROI', index=False)
            if len(high_ctr_no_convert) > 0:
                high_ctr_no_convert.to_excel(writer, sheet_name='高CTR低转化', index=False)
            if len(top_performers) > 0:
                top_performers.to_excel(writer, sheet_name='优质素材', index=False)
        buffer.seek(0)
        st.download_button('下载完整报表', buffer, file_name='TikTok_分析报表.xlsx')

        if len(zero_cost_with_orders) > 0:
            buf1 = io.BytesIO()
            zero_cost_with_orders.to_excel(buf1, index=False)
            buf1.seek(0)
            st.download_button('下载消耗为0有出单', buf1, file_name='zero_cost_with_orders.xlsx')

        if len(learning_high_ctr) > 0:
            buf2 = io.BytesIO()
            learning_high_ctr.to_excel(buf2, index=False)
            buf2.seek(0)
            st.download_button('下载Learning高CTR素材', buf2, file_name='learning_high_ctr.xlsx')

        if len(high_spend_low_roi) > 0:
            buf3 = io.BytesIO()
            high_spend_low_roi.to_excel(buf3, index=False)
            buf3.seek(0)
            st.download_button('下载高消耗低ROI素材', buf3, file_name='high_spend_low_roi.xlsx')

        if len(high_ctr_no_convert) > 0:
            buf4 = io.BytesIO()
            high_ctr_no_convert.to_excel(buf4, index=False)
            buf4.seek(0)
            st.download_button('下载高CTR低转化素材', buf4, file_name='high_ctr_no_convert.xlsx')

        if len(top_performers) > 0:
            buf5 = io.BytesIO()
            top_performers.to_excel(buf5, index=False)
            buf5.seek(0)
            st.download_button('下载优质素材', buf5, file_name='top_performers.xlsx')
