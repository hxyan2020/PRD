# 数据需求：LP Scanner 原始数据（统一大表）

## 1. 基本信息

**提需人：** （请填写）

**提需团队：** 风控 / 报价自研（LP Scanner）

**需求背景：**  
自研侧建设 LP Scanner，用于评估各 LP 报价与执行质量。核心指标包括：有效价差 / 成本、目标单量处深度、成交率、拒单率及原因、滑点对称性、延迟（均值 / p95 / p99）、报价完整性、可用性 / 故障切换。上述指标依赖盘口 tick（及部分成交 / 拒单）原始数据，不可仅依赖宣传价差或最终评分。公司已建设 Quote Hub（region：`London` / `Hong Kong` / `tokyo` / `New York`），具备各 LP 盘口历史与实时能力；需求方需由 DPI 在 Databricks 统一落库，并支持自研应用拉取全历史与实时增量。

**需求目的：**

- **解决什么问题：**  
  LP Scanner 缺少可回测、可增量同步的统一原始数据底表，无法稳定覆盖「公司全部在交易商品 × Quote Hub 全部 LP」的全历史与实时盘口（及可对齐的执行原始字段）。

- **解决方案：**  
  由 DPI 在 Databricks **产出一张统一大表**（物理实现可内部拆分，但对需求方仅暴露这一张表 / 视图）。覆盖公司全部在交易商品及 Quote Hub 全部 LP 的 tick / 盘口原始字段，以及计算 Scanner 指标所需的执行类原始字段（若公司已有）。**全历史与实时（含近实时）均须交付**。指标计算与评分由自研完成，DPI 仅提供原始数据。

---

## 2. 产出表 / 指标

**表名：** `vw_lp_scanner_raw`（建议名；最终以 DPI 命名为准，对外仅此一张）

**时效：** 离线 + 实时（含近实时）

**更新频率：** 实时（或分钟级微批，须书面承诺 SLA）；历史按日可查

**主键：** `region` + `lp_source` + `symbol` + `quote_time` + `sequence`  
（若无 `sequence`，则以 `received_time` + `event_id` 为等价唯一键；最终以 DPI 字段字典为准）

**重刷周期：** **全历史（数仓有存即须可查，不做近 7/30 天截断）**；删除前须提前通知需求方。首次接入须支持一次性全量回灌。

**表结构：**

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `event_id` | 唯一行标识 | 一行对应一条盘口快照（或可还原为快照的增量） | Quote Hub History / 实时采集 | string / bigint | Hub event id 或生成 | 建议全局唯一，便于追溯 |
| `region` | Quote Hub 区域 | 固定四值 | Quote Hub Catalog / book | string | region | `London` / `Hong Kong` / `tokyo` / `New York`；与 Hub 大小写一致；不得四区合并 |
| `lp_source` | LP / 报价源 | 与 Hub source 完全一致 | Quote Hub Catalog / book | string | source | 大小写敏感，如 `OneZero_DMA`、`BinanceFutureUSDM` |
| `symbol` | Hub 品种代码 | 与 Hub catalog 一致 | Quote Hub Catalog / book | string | symbol | — |
| `company_symbol` | 公司内部品种 | 公司在交易目录 ↔ Hub 映射 | 公司交易目录 + Hub catalog | string | 映射结果 | 一对多允许；映射不上可空；范围须覆盖公司全部正在交易商品 |
| `asset_class` | 资产类别 | 外汇 / 贵金属 / 指数 / 股票 CFD / 加密 / 原油等 | 公司交易目录 | string | — | 便于 Scanner 按产品线筛选 |
| `list_status` | 上下架状态 | 下架品种历史仍保留 | 公司交易目录 | string | — | — |
| `quote_time` | 源侧报价时间 | UTC | Quote Hub book | timestamp（微秒/纳秒） | quote_time | 统一 UTC |
| `send_time` | 源发出时间 | UTC；有则存 | Quote Hub book | timestamp | send_time | 无则空 |
| `received_time` | Hub / 采集收到时间 | UTC | Quote Hub book | timestamp | received_time | 用于行情路径延迟 |
| `ingest_time` | 写入 Databricks 时间 | 仓侧写入时刻 | 管道 | timestamp | — | 实时增量 watermark |
| `price_exponent` | 价格指数 | mantissa 还原 | Quote Hub book | int | price_exponent | `price = mantissa * 10^price_exponent`（写入字段字典） |
| `size_exponent` | 数量指数 | mantissa 还原 | Quote Hub book | int | size_exponent | 同上 |
| `bid_prices` | 买盘各档价格 | 最优档在前；**多档** | Quote Hub book | array&lt;decimal&gt; 或等价 | bid prices | Scanner 深度指标需要多档，不得仅 mid |
| `bid_sizes` | 买盘各档数量 | 与 bid_prices 对齐 | Quote Hub book | array&lt;decimal&gt; 或等价 | bid sizes | — |
| `ask_prices` | 卖盘各档价格 | 最优档在前；**多档** | Quote Hub book | array&lt;decimal&gt; 或等价 | ask prices | — |
| `ask_sizes` | 卖盘各档数量 | 与 ask_prices 对齐 | Quote Hub book | array&lt;decimal&gt; 或等价 | ask sizes | — |
| `book_depth` | 档位数 | 如 1 / 5 / 10 | Quote Hub book 或派生 | int | — | 建议 |
| `is_snapshot` | 是否全量快照 | 存在增量时必备 | Quote Hub book | boolean | — | — |
| `sequence` | 消息序号 | 缺口 / 完整性检测 | Quote Hub book | bigint | sequence | 强烈建议 |
| `msg_type` | 消息类型 | 会话 / 缺口诊断 | Quote Hub book | string | msg_type | 强烈建议 |
| `gap_flag` | 是否处于已知缺口 | 该时刻是否落在缺口区间 | Hub `/history/gaps` 或自建 | boolean | — | 无独立缺口表时，须在本表可判定或另附说明 |
| `gap_reason` | 缺口原因 | 未采集 / 源静默 / 权限等 | 同上 | string | — | 可知则填 |
| `order_id` | 订单号 | 与行情可对齐的订单 | 执行 / FIX 仓（若有） | string | order_id | 【需 DPI】无执行库则空；用于成交率 / 拒单 / 滑点 |
| `exec_id` | 成交号 | — | 执行仓 | string | exec_id | 同上 |
| `side` | 买卖方向 | — | 执行仓 | string | side | 同上 |
| `order_type` | 订单类型 | 市价 / 限价 / 止损等 | 执行仓 | string | order_type | 同上 |
| `request_price` | 请求价 | — | 执行仓 | decimal | request_price | 同上 |
| `request_size` | 请求量 | — | 执行仓 | decimal | request_size | 同上 |
| `fill_price` | 成交价 | — | 执行仓 | decimal | fill_price | 同上 |
| `fill_size` | 成交量 | — | 执行仓 | decimal | fill_size | 同上 |
| `fill_time` | 成交时间 | UTC | 执行仓 | timestamp | fill_time | 同上 |
| `reject_flag` | 是否拒单 | — | 执行仓 | boolean | — | 同上 |
| `reject_code` | 拒单原因码 | 含 last look 相关码 | 执行仓 | string | reject_code | 同上 |
| `reject_time` | 拒单时间 | UTC | 执行仓 | timestamp | reject_time | 同上 |
| `last_look_flag` | 是否 last look | 有则存 | 执行仓 | boolean | — | 同上 |

**范围约束（写入本表即可，不另建表）：**

- 商品：公司全部正在交易 / 正在报价品种（下架可标 `list_status`，历史行仍保留）。  
- LP：Quote Hub Catalog 全部 source；四 region 全覆盖。  
- 时效：**全历史 + 实时 / 近实时**同表同字段；差异仅在可查深度与最新到达延迟。

---

## 3. 模板外补充说明（仅 LP Scanner）

### 3.1 指标与本表字段对照

| Scanner 指标 | 本表主要依赖字段 | 提供方 |
| --- | --- | --- |
| 有效价差 / 成本 | `bid_*` / `ask_*`；all-in 另需 `fill_*`、费用类（若有） | 盘口【需 DPI】；成交【需 DPI】（若有）；加点规则【自研可产】 |
| 目标单量处深度 | 多档 `bid_prices/sizes`、`ask_prices/sizes` | 【需 DPI】 |
| 成交率 Fill ratio | `order_id`、`fill_*` | 【需 DPI】执行；Hub 不具备 |
| 拒单率 + 原因 | `reject_*`、`last_look_flag` | 【需 DPI】执行；Hub 不具备 |
| 滑点对称性 | `request_price` vs `fill_price`、`order_type`、`side` | 【需 DPI】执行；Hub 不具备 |
| 延迟 avg/p95/p99 | `quote_time` / `send_time` / `received_time`；订单时间戳（若有） | 行情【需 DPI】；订单【需 DPI】；机房探针【自研可产】 |
| 报价完整性 | book 连续字段、`sequence`、`gap_flag` / `gap_reason` | 【需 DPI】；判定规则【自研可产】 |
| 可用性 / 故障切换 | `sequence` / `msg_type` / 缺口与中断信息 | 【需 DPI】；切换策略【自研可产】 |

若暂无执行库：请书面确认「本期仅盘口字段」；成交率 / 拒单 / 滑点相关列可空并列入二期。**盘口字段的全历史与实时仍须按期交付。**

### 3.2 【自研可产】（不强制 DPI 建设）

- 自 book 计算的 mid / spread / 深度 / 交叉盘 / 陈旧度 / 行情路径延迟  
- LP Scanner 页面编辑型评分、区域 / 产品标签  
- 自研机房探针延迟  
- 公网对照价（Yahoo 等；非正式 Hub LP）

### 3.3 拉取与 SLA

| 模式 | 要求 |
| --- | --- |
| 全历史回灌 | 按日期范围对本表做批量导出 / SQL 扫描；有存即须可查 |
| 实时 / 近实时增量 | 新数据持续写入本表；可用 `ingest_time` 拉增量；日级底线，分钟级为佳，秒级为优 |

请提供：本表 catalog.schema 全名、只读账号流程、示例 SQL（全日 / 增量 / 按 symbol·LP·region）、限速与费用、两套 SLA（历史完整性 + 实时到达 p95）。

### 3.4 验收（针对本表）

1. 抽样 ≥3 region × ≥5 LP × ≥20 公司在交易品种，与 Quote Hub catalog / history 字段对齐、量级同阶。  
2. 全历史：各 LP 最早可查日期可提供；最早一周与最近一周可查。  
3. 实时：交易时段可拉到当日最新进仓行；延迟不超过书面 SLA。  
4. 自研账号对本表跑通：全历史回灌一次 + 实时增量一次。  
5. 可自本表盘口字段计算 spread / 深度 / 交叉盘；若执行列有值，可样本用于成交率 / 拒单 / 滑点计算。
