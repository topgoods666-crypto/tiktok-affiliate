# TikTok Shop 财务分析系统

针对 TikTok Shop（印尼 COD 印花T恤）的电商财务分析系统，支持上传订单表和广告表，自动计算广告效果、SKU 利润、GMV Max 补贴后的真实利润，并输出投放决策建议。

## 功能特性

- 📊 广告效果分析（CTR / CVR / CPM / CPC / CPA / ROI）
- 💰 SKU 利润分析（版型级）
- 🎯 GMV Max 补贴计算
- 📈 退货率统计
- 🔍 自动生成投放决策建议
- 📥 导出完整 Excel 报表

## 快速启动

### 方式一：本地运行

```bash
# 安装依赖
pip install -r requirements.txt

# 启动应用
streamlit run main.py
```

访问：http://localhost:8501

### 方式二：Docker 运行

```bash
# 构建并启动
docker-compose up --build

# 后台运行
docker-compose up -d
```

访问：http://localhost:8501

停止服务：
```bash
docker-compose down
```

## 使用说明

1. 上传**订单表**（Order Excel）
   - 必需列：SKU, Product, Order Status, SKU Subtotal After Discount, Product Cost

2. 上传**广告表**（Ads Excel）
   - 必需列：Product, Video, Spend, Impressions, Clicks, Orders, GMV

3. 设置**目标 ROI**（默认 10）

4. 查看分析结果：
   - 总览仪表板
   - 决策建议
   - 广告分析（视频级）
   - SKU（版型）分析
   - 可视化图表

5. 下载完整报表（Excel 格式）

## 业务逻辑

### GMV Max 补贴规则
- 订单数 ≥ 20 单
- 实际 ROI < 目标 ROI
- 补贴到：目标 ROI × 90%

### 补贴计算公式
```
IF 订单数 ≥ 20:
    目标花费 = GMV / (目标ROI × 0.9)
    补贴后花费 = min(实际花费, 目标花费)
ELSE:
    补贴后花费 = 实际花费
```

### 利润计算
```
毛利 = 销售额 - 广告费用（补贴后）- 商品成本
毛利率 = 毛利 / 销售额
```

## 技术栈

- Python 3.11
- Streamlit（Web 界面）
- Pandas（数据处理）
- Plotly（数据可视化）
- openpyxl（Excel 读写）
- Docker（容器化部署）

## 测试示例

### 边界测试场景

1. **无补贴场景**（订单数 < 20）
2. **有补贴场景**（订单数 ≥ 20 且实际 ROI < 目标 ROI × 0.9）
3. **无需补贴场景**（订单数 ≥ 20 但实际 ROI ≥ 目标 ROI × 0.9）
4. **空数据处理**
5. **缺失列处理**

## 输出报表

### 广告分析表
- Video, Spend, 补贴后花费, Impressions, Clicks, Orders, GMV
- CTR, CVR, CPM, CPC, CPA, 实际ROI, 补贴后ROI
- 状态（安全区/冲单区/高风险）
- 素材判断（爆款素材/产品价格问题/素材问题）

### 版型分析表
- KT, 总订单, 销售额, 广告费用, 成本, 毛利, 毛利率, ROI, 退货率
- 标记（爆款/假爆款/亏损款/正常）

## 决策建议示例

- ✅ X 个视频已达20单，可继续放量
- ⚠️ X 个视频在冲单区(15-20单)，需加速投放
- 🔍 X 个视频高CTR低CVR，需优化产品/价格
- 💰 X 个版型毛利为正，可长期投放
- ❌ X 个版型亏损，需调整或停止
