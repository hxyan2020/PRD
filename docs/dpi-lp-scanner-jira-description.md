## Summary
向 DPI 申请 Databricks 统一底表，供 LP Scanner 拉取全历史与实时原始数据（盘口 tick + 可对齐的执行字段）。

## Background
自研 LP Scanner 需评估各 LP 报价与执行质量，核心指标包括：有效价差/成本、目标单量处深度、成交率、拒单率及原因、滑点对称性、延迟（均值/p95/p99）、报价完整性、可用性/故障切换。

上述指标依赖盘口 tick 及部分成交/拒单原始数据，不可仅依赖宣传价差或最终评分。公司已建设 Quote Hub（London / Hong Kong / tokyo / New York），具备各 LP 盘口历史与实时能力。现需 DPI 在 Databricks 统一落库，并对自研应用开放拉取。

## Goal
DPI 对外仅交付 **一张统一表/视图**（建议名：`vw_lp_scanner_raw`），覆盖：
- 公司全部正在交易商品
- Quote Hub 全部 LP × 四 region
- 盘口 tick/book 原始字段（多档）
- 计算 Scanner 指标所需的执行类原始字段（若公司已有 FIX/执行仓）

**全历史与实时（含近实时）均须交付**，同表同字段。指标计算与评分由自研完成；DPI 仅提供原始数据。

## Scope

### In Scope
- 一张产出表，含盘口主字段 +（可选）执行对齐字段
- 全历史回灌（数仓有存即须可查；支持一次性全量回灌）
- 实时/近实时增量拉取（可用 `ingest_time` watermark）
- 只读账号、表全名、示例 SQL、延迟 SLA（书面）

### Out of Scope
- DPI 计算并交付 LP Scanner 最终评分
- 替代 Quote Hub 毫秒级 WebSocket（不减免 Databricks 实时增量义务）
- 自研公网对照价（Yahoo 等）强制入库

## Data Coverage
| 项 | 要求 |
| --- | --- |
| 商品 | 公司全部正在交易/报价品种；下架可标状态，历史行保留 |
| LP / Region | Quote Hub Catalog 全部 source；`London` / `Hong Kong` / `tokyo` / `New York` |
| 粒度 | 多档盘口快照或可还原快照的增量；不得仅 mid |
| 时效 | 离线 + 实时；日级底线，分钟级为佳，秒级为优 |

## Key Fields（摘要）
盘口：`region`, `lp_source`, `symbol`, `company_symbol`, `quote_time`, `send_time`, `received_time`, `ingest_time`, `bid_prices/sizes`, `ask_prices/sizes`, `sequence`, `gap_flag` 等。

执行（若有）：`order_id`, `exec_id`, `side`, `order_type`, `request_price/size`, `fill_price/size/time`, `reject_*`, `last_look_flag`。

完整字段字典见附件/关联文档：`docs/dpi-databricks-lp-tick-data-request.md`。

## Metric ↔ Raw Data
| 指标 | 依赖 | Owner |
| --- | --- | --- |
| 有效价差/成本 | 多档盘口；all-in 另需成交/费用 | 盘口 DPI；成交 DPI（若有）；加点自研 |
| 目标单量处深度 | 多档 bid/ask | DPI |
| 成交率 | 订单/成交结果 | DPI 执行（Hub 无） |
| 拒单率+原因 | 拒单记录/原因码 | DPI 执行（Hub 无） |
| 滑点对称性 | 请求价 vs 成交价 | DPI 执行（Hub 无） |
| 延迟 | quote/send/received；订单时间戳 | 行情 DPI；订单 DPI；探针自研 |
| 报价完整性 | book + sequence/gap | DPI；规则自研 |
| 可用性/故障切换 | sequence/msg/缺口 | DPI；策略自研 |

若暂无执行库：书面确认「本期仅盘口」；执行列可空并二期补充。**盘口全历史与实时仍须按期交付。**

## Acceptance Criteria
- [ ] 对外仅暴露一张表/视图，字段与范围满足上文
- [ ] 抽样 ≥3 region × ≥5 LP × ≥20 公司在交易品种，与 Quote Hub catalog/history 对齐、量级同阶
- [ ] 全历史：提供各 LP 最早可查日期；最早一周与最近一周可查
- [ ] 实时：交易时段可拉到当日最新进仓行；延迟不超过书面 SLA
- [ ] 自研账号跑通：全历史回灌一次 + 实时增量一次
- [ ] 可自盘口字段计算 spread/深度/交叉盘；执行列有值时可样本计算成交率/拒单/滑点
- [ ] 交付：catalog.schema 全名、只读账号流程、示例 SQL、限速/费用说明、两套 SLA（历史完整性 + 实时 p95）

## Self-Produced（不强制 DPI）
mid/spread/深度/交叉盘/陈旧度/行情路径延迟；Scanner 编辑型评分与标签；机房探针；公网对照价。

## Deliverables from DPI
1. 表/视图全名与字段字典（时区、精度、mantissa 规则）
2. 只读账号与拉取样例（全历史 + 增量）
3. 实时写入方式与延迟 SLA（书面）
4. 各 LP 最早可查日期 / 缺口说明
5. 是否含执行/拒单数据的书面确认
