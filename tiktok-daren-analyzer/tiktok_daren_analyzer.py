#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""TikTok 达人数据分析系统 — 读取 Excel 黄色行，生成独立交互式 HTML"""

import os
import sys
import json
import math
import pandas as pd
from openpyxl import load_workbook
from openpyxl.styles import PatternFill

# ── 配置 ──────────────────────────────────────────────

DEFAULT_INPUT = "达人数据.xlsx"

COLUMN_MAP = {
    "Affiliate shoppable video GMV": "精选联盟达人带货总成交额",
    "Affiliate items refunded": "精选联盟达人退款量",
    "Target collaboration est. commission": "定向邀约达人佣金",
    "Target collaboration GMV": "邀约达人成交额",
    "Affiliate orders": "达人订单数",
}

COMPUTED_COLUMNS = ["退款率", "定向佣金", "平均订单金额", "GMV占比", "高风险标记"]

# ── 黄色检测 ──────────────────────────────────────────

def is_yellow(cell):
    """判断单元格是否为黄色填充"""
    fill = cell.fill
    if fill is None or fill.fgColor is None:
        return False
    color = fill.fgColor
    if color.type == "rgb" and color.rgb and isinstance(color.rgb, str):
        rgb = color.rgb.lstrip("#")
        if len(rgb) == 8:
            rgb = rgb[2:]
        if len(rgb) == 6:
            r, g, b = int(rgb[0:2], 16), int(rgb[2:4], 16), int(rgb[4:6], 16)
            return r > 200 and g > 200 and b < 100
    if color.type == "indexed":
        yellow_indices = {5, 6, 13, 34, 36, 43}
        if color.indexed in yellow_indices:
            return True
    if color.type == "theme":
        if color.theme == 0 and color.tint and abs(color.tint) < 0.01:
            return False
    return False


def extract_yellow_rows(filepath):
    """提取 Excel 中所有含黄色单元格的行"""
    wb = load_workbook(filepath, data_only=True)
    ws = wb.active

    headers = [cell.value for cell in ws[1]]
    yellow_row_indices = set()

    for row in ws.iter_rows(min_row=2):
        for cell in row:
            if is_yellow(cell):
                yellow_row_indices.add(cell.row)
                break

    rows_data = []
    for row_idx in sorted(yellow_row_indices):
        row_vals = {}
        for col_idx, header in enumerate(headers):
            if header is not None:
                row_vals[str(header).strip()] = ws.cell(row=row_idx, column=col_idx + 1).value
        rows_data.append(row_vals)

    wb.close()
    return pd.DataFrame(rows_data), headers

# ── 计算列 ────────────────────────────────────────────

def safe_div(a, b):
    """安全除法，避免除零"""
    try:
        a = float(a) if a is not None else 0
        b = float(b) if b is not None else 0
        return a / b if b != 0 else 0
    except (ValueError, TypeError):
        return 0


def to_num(val):
    """将值转为浮点数"""
    if val is None:
        return 0
    try:
        return float(val)
    except (ValueError, TypeError):
        return 0


def add_computed_columns(df):
    """添加计算列"""
    gmv_col = "Affiliate shoppable video GMV"
    refund_col = "Affiliate items refunded"
    commission_col = "Target collaboration est. commission"
    target_gmv_col = "Target collaboration GMV"
    orders_col = "Affiliate orders"

    df["退款率"] = df.apply(
        lambda r: 1 - safe_div(to_num(r.get(refund_col)), to_num(r.get(gmv_col))), axis=1
    )
    df["定向佣金"] = df.apply(
        lambda r: safe_div(to_num(r.get(commission_col)), to_num(r.get(target_gmv_col))), axis=1
    )
    df["平均订单金额"] = df.apply(
        lambda r: safe_div(to_num(r.get(gmv_col)), to_num(r.get(orders_col))), axis=1
    )

    total_gmv = df[gmv_col].apply(to_num).sum()
    df["GMV占比"] = df[gmv_col].apply(lambda v: safe_div(to_num(v), total_gmv))

    df["高风险标记"] = df["退款率"].apply(lambda v: "⚠️ 高风险" if v > 0.1 else "正常")

    return df


def rename_columns(df):
    """将英文列名映射为中文"""
    return df.rename(columns=COLUMN_MAP)

# ── HTML 生成 ─────────────────────────────────────────

def generate_html(df):
    """生成完整的独立 HTML 文件"""
    columns = list(df.columns)
    rows_json = []
    for _, row in df.iterrows():
        r = {}
        for col in columns:
            val = row[col]
            if val is None or (isinstance(val, float) and math.isnan(val)):
                r[col] = ""
            else:
                r[col] = val
        rows_json.append(r)

    data_json = json.dumps(rows_json, ensure_ascii=False, default=str)
    columns_json = json.dumps(columns, ensure_ascii=False)

    # 达人名称列：优先用第一列作为达人标识
    name_col = columns[0]

    html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>TikTok 达人数据分析系统</title>
<script src="https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
<style>
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif; background: #f0f2f5; color: #333; }}
.header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 30px 40px; }}
.header h1 {{ font-size: 28px; margin-bottom: 8px; }}
.header p {{ opacity: 0.85; font-size: 14px; }}
.container {{ max-width: 1400px; margin: 0 auto; padding: 20px; }}
.toolbar {{ display: flex; gap: 12px; align-items: center; margin: 20px 0; flex-wrap: wrap; }}
.toolbar input {{ padding: 10px 16px; border: 1px solid #d9d9d9; border-radius: 6px; font-size: 14px; width: 300px; outline: none; transition: border-color 0.3s; }}
.toolbar input:focus {{ border-color: #667eea; }}
.btn {{ padding: 10px 20px; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; transition: all 0.3s; }}
.btn-primary {{ background: #667eea; color: #fff; }}
.btn-primary:hover {{ background: #5a6fd6; }}
.btn-success {{ background: #52c41a; color: #fff; }}
.btn-success:hover {{ background: #49b018; }}
.btn-toggle {{ background: #fff; color: #667eea; border: 1px solid #667eea; }}
.btn-toggle.active {{ background: #667eea; color: #fff; }}
.stats {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 20px 0; }}
.stat-card {{ background: #fff; border-radius: 10px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }}
.stat-card .label {{ font-size: 13px; color: #888; margin-bottom: 6px; }}
.stat-card .value {{ font-size: 24px; font-weight: 700; color: #333; }}
.table-wrap {{ background: #fff; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); overflow-x: auto; margin: 20px 0; }}
table {{ width: 100%; border-collapse: collapse; font-size: 13px; }}
th {{ background: #fafafa; padding: 12px 14px; text-align: left; cursor: pointer; user-select: none; white-space: nowrap; border-bottom: 2px solid #f0f0f0; position: relative; }}
th:hover {{ background: #f0f0f0; }}
th .sort-icon {{ margin-left: 4px; color: #bbb; }}
th .sort-icon.asc::after {{ content: " ▲"; color: #667eea; }}
th .sort-icon.desc::after {{ content: " ▼"; color: #667eea; }}
td {{ padding: 10px 14px; border-bottom: 1px solid #f5f5f5; white-space: nowrap; }}
tr:hover {{ background: #fafafa; }}
tr.high-risk {{ background: #fff1f0 !important; }}
tr.high-risk:hover {{ background: #ffe4e1 !important; }}
.risk-badge {{ color: #ff4d4f; font-weight: 600; }}
.normal-badge {{ color: #52c41a; }}
.charts-section {{ margin: 30px 0; }}
.chart-container {{ background: #fff; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 20px; margin: 20px 0; }}
.chart-box {{ width: 100%; height: 420px; }}
.chart-toggle {{ display: flex; gap: 8px; margin-bottom: 16px; }}
.count-info {{ font-size: 13px; color: #888; margin-left: auto; }}
</style>
</head>
<body>
<div class="header">
  <h1>TikTok 达人数据分析系统</h1>
  <p>黄色标记达人数据 · 自动计算风险指标 · 交互式图表分析</p>
</div>
<div class="container">
  <div id="stats" class="stats"></div>
  <div class="toolbar">
    <input type="text" id="searchInput" placeholder="搜索达人名称、数据..." oninput="filterTable()">
    <button class="btn btn-success" onclick="exportExcel()">导出 Excel</button>
    <span class="count-info" id="countInfo"></span>
  </div>
  <div class="table-wrap">
    <table id="dataTable">
      <thead><tr id="tableHead"></tr></thead>
      <tbody id="tableBody"></tbody>
    </table>
  </div>
  <div class="charts-section">
    <div class="chart-container">
      <h3 style="margin-bottom:12px;">达人 GMV 分布</h3>
      <div class="chart-toggle">
        <button class="btn btn-toggle active" onclick="switchChart1('bar',this)">柱状图</button>
        <button class="btn btn-toggle" onclick="switchChart1('line',this)">折线图</button>
      </div>
      <div id="chart1" class="chart-box"></div>
    </div>
    <div class="chart-container">
      <h3 style="margin-bottom:12px;">达人关键指标对比</h3>
      <div class="chart-toggle">
        <button class="btn btn-toggle active" onclick="switchChart2('bar',this)">柱状图</button>
        <button class="btn btn-toggle" onclick="switchChart2('line',this)">折线图</button>
      </div>
      <div id="chart2" class="chart-box"></div>
    </div>
  </div>
</div>
<!-- __HTML_SCRIPT_MARKER__ -->
</body>
</html>'''

    return html, data_json, columns_json, name_col

def generate_script_block(data_json, columns_json, name_col):
    """生成 HTML 内嵌的 JavaScript"""
    return f'''<script>
const DATA = {data_json};
const COLUMNS = {columns_json};
const NAME_COL = {json.dumps(name_col, ensure_ascii=False)};
let currentData = [...DATA];
let sortCol = null;
let sortDir = "asc";

function fmt(val, col) {{
    if (val === "" || val === null || val === undefined) return "-";
    if (col === "退款率" || col === "定向佣金" || col === "GMV占比") return (val * 100).toFixed(2) + "%";
    if (col === "平均订单金额" || col === "精选联盟达人带货总成交额" || col === "定向邀约达人佣金" || col === "邀约达人成交额")
        return typeof val === "number" ? "$" + val.toLocaleString("en-US", {{minimumFractionDigits:2, maximumFractionDigits:2}}) : val;
    if (col === "达人订单数" || col === "精选联盟达人退款量")
        return typeof val === "number" ? val.toLocaleString() : val;
    return val;
}}

function renderStats() {{
    const s = document.getElementById("stats");
    const total = DATA.length;
    const gmvKey = "精选联盟达人带货总成交额";
    const totalGMV = DATA.reduce((a, r) => a + (parseFloat(r[gmvKey]) || 0), 0);
    const highRisk = DATA.filter(r => r["高风险标记"] === "⚠️ 高风险").length;
    const ordersKey = "达人订单数";
    const totalOrders = DATA.reduce((a, r) => a + (parseFloat(r[ordersKey]) || 0), 0);
    const avgRefund = DATA.reduce((a, r) => a + (parseFloat(r["退款率"]) || 0), 0) / (total || 1);
    s.innerHTML = `
        <div class="stat-card"><div class="label">达人总数</div><div class="value">${{total}}</div></div>
        <div class="stat-card"><div class="label">总 GMV</div><div class="value">${{totalGMV.toLocaleString("en-US", {{style:"currency",currency:"USD"}})}}</div></div>
        <div class="stat-card"><div class="label">总订单数</div><div class="value">${{totalOrders.toLocaleString()}}</div></div>
        <div class="stat-card"><div class="label">高风险达人</div><div class="value" style="color:${{highRisk>0?'#ff4d4f':'#52c41a'}}">${{highRisk}}</div></div>
        <div class="stat-card"><div class="label">平均退款率</div><div class="value">${{(avgRefund*100).toFixed(2)}}%</div></div>
    `;
}}

function renderHead() {{
    const tr = document.getElementById("tableHead");
    tr.innerHTML = COLUMNS.map(c => `<th onclick="sortTable('${{c}}')">${{c}}<span class="sort-icon" id="sort_${{c.replace(/\\s/g,'_')}}"></span></th>`).join("");
}}

function renderBody(data) {{
    const tb = document.getElementById("tableBody");
    tb.innerHTML = data.map(r => {{
        const cls = r["高风险标记"] === "⚠️ 高风险" ? ' class="high-risk"' : "";
        const cells = COLUMNS.map(c => {{
            let v = fmt(r[c], c);
            if (c === "高风险标记" && r[c] === "⚠️ 高风险") v = `<span class="risk-badge">${{v}}</span>`;
            else if (c === "高风险标记") v = `<span class="normal-badge">${{v}}</span>`;
            return `<td>${{v}}</td>`;
        }}).join("");
        return `<tr${{cls}}>${{cells}}</tr>`;
    }}).join("");
    document.getElementById("countInfo").textContent = `显示 ${{data.length}} / ${{DATA.length}} 条`;
}}

function sortTable(col) {{
    if (sortCol === col) sortDir = sortDir === "asc" ? "desc" : "asc";
    else {{ sortCol = col; sortDir = "asc"; }}
    document.querySelectorAll(".sort-icon").forEach(e => e.className = "sort-icon");
    const icon = document.getElementById("sort_" + col.replace(/\\s/g, "_"));
    if (icon) icon.className = "sort-icon " + sortDir;
    currentData.sort((a, b) => {{
        let va = a[col], vb = b[col];
        if (typeof va === "number" && typeof vb === "number") return sortDir === "asc" ? va - vb : vb - va;
        va = String(va || ""); vb = String(vb || "");
        return sortDir === "asc" ? va.localeCompare(vb, "zh") : vb.localeCompare(va, "zh");
    }});
    renderBody(currentData);
}}

function filterTable() {{
    const q = document.getElementById("searchInput").value.toLowerCase();
    currentData = DATA.filter(r => COLUMNS.some(c => String(r[c] || "").toLowerCase().includes(q)));
    renderBody(currentData);
}}

function exportExcel() {{
    const header = COLUMNS;
    const rows = currentData.map(r => COLUMNS.map(c => {{
        let v = r[c];
        if (["退款率","定向佣金","GMV占比"].includes(c) && typeof v === "number") return (v * 100).toFixed(2) + "%";
        return v;
    }}));
    const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "达人数据");
    XLSX.writeFile(wb, "TikTok达人数据导出.xlsx");
}}

let chart1, chart2, chart1Type = "bar", chart2Type = "bar";

function renderChart1(type) {{
    if (!chart1) chart1 = echarts.init(document.getElementById("chart1"));
    const names = DATA.map(r => r[NAME_COL] || "未知");
    const gmvKey = "精选联盟达人带货总成交额";
    const vals = DATA.map(r => parseFloat(r[gmvKey]) || 0);
    chart1.setOption({{
        tooltip: {{ trigger: "axis" }},
        xAxis: {{ type: "category", data: names, axisLabel: {{ rotate: 30, fontSize: 11 }} }},
        yAxis: {{ type: "value", name: "GMV ($)" }},
        series: [{{ name: "GMV", type: type, data: vals, itemStyle: {{ color: "#667eea" }}, smooth: true }}],
        grid: {{ left: 80, right: 30, bottom: 80 }}
    }}, true);
}}

function renderChart2(type) {{
    if (!chart2) chart2 = echarts.init(document.getElementById("chart2"));
    const names = DATA.map(r => r[NAME_COL] || "未知");
    const refund = DATA.map(r => parseFloat(((r["退款率"] || 0) * 100).toFixed(2)));
    const commission = DATA.map(r => parseFloat(((r["定向佣金"] || 0) * 100).toFixed(2)));
    const avgOrder = DATA.map(r => parseFloat((r["平均订单金额"] || 0).toFixed(2)));
    chart2.setOption({{
        tooltip: {{ trigger: "axis" }},
        legend: {{ data: ["退款率(%)", "定向佣金(%)", "平均订单金额($)"], top: 0 }},
        xAxis: {{ type: "category", data: names, axisLabel: {{ rotate: 30, fontSize: 11 }} }},
        yAxis: [
            {{ type: "value", name: "百分比 (%)", position: "left" }},
            {{ type: "value", name: "金额 ($)", position: "right" }}
        ],
        series: [
            {{ name: "退款率(%)", type: type, data: refund, smooth: true, itemStyle: {{ color: "#ff4d4f" }} }},
            {{ name: "定向佣金(%)", type: type, data: commission, smooth: true, itemStyle: {{ color: "#faad14" }} }},
            {{ name: "平均订单金额($)", type: type, data: avgOrder, yAxisIndex: 1, smooth: true, itemStyle: {{ color: "#52c41a" }} }}
        ],
        grid: {{ left: 80, right: 80, bottom: 80 }}
    }}, true);
}}

function switchChart1(type, btn) {{
    chart1Type = type;
    btn.parentElement.querySelectorAll(".btn-toggle").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderChart1(type);
}}

function switchChart2(type, btn) {{
    chart2Type = type;
    btn.parentElement.querySelectorAll(".btn-toggle").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderChart2(type);
}}

window.addEventListener("resize", () => {{ if(chart1) chart1.resize(); if(chart2) chart2.resize(); }});

renderStats();
renderHead();
renderBody(currentData);
renderChart1(chart1Type);
renderChart2(chart2Type);
</script>'''

# ── 主入口 ────────────────────────────────────────────

def main():
    if len(sys.argv) > 1:
        filepath = sys.argv[1]
    elif os.path.exists(DEFAULT_INPUT):
        filepath = DEFAULT_INPUT
    else:
        filepath = input(f"请输入 Excel 文件路径（默认: {DEFAULT_INPUT}）: ").strip()
        if not filepath:
            filepath = DEFAULT_INPUT

    if not os.path.exists(filepath):
        print(f"错误: 文件不存在 — {filepath}")
        sys.exit(1)

    print(f"正在读取: {filepath}")
    df, original_headers = extract_yellow_rows(filepath)

    if df.empty:
        print("未找到黄色标记的行，请检查 Excel 文件中是否有黄色高亮单元格。")
        sys.exit(1)

    print(f"提取到 {len(df)} 行黄色标记数据")

    df = add_computed_columns(df)
    df = rename_columns(df)

    html_template, data_json, columns_json, name_col = generate_html(df)
    script_block = generate_script_block(data_json, columns_json, name_col)
    final_html = html_template.replace("<!-- __HTML_SCRIPT_MARKER__ -->", script_block)

    output_path = "TikTok达人数据分析系统.html"
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(final_html)

    abs_path = os.path.abspath(output_path)
    print(f"分析完成! 网页已生成: {abs_path}")
    print(f"请在浏览器中打开查看。")


if __name__ == "__main__":
    main()
