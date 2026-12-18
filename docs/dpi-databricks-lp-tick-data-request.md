# 数据需求：Quote Hub Tick / 盘口与 LP Scanner 原始数据（统一大表）

## 1. 基本信息

**提需人：** （请填写）

**提需团队：** 风控 / 报价自研（报价 AI 排查助手、价差告警、LP Scanner）

**需求背景：**  
公司已建设 Quote Hub（region：`London` / `Hong Kong` / `tokyo` / `New York`），对接 Binance、OneZero、CMC、Activ、ISPrime、Finalto 等 LP，可提供实时盘口及按日历史数据。报价与风控自研侧需开展价差 / 报价质量监控，以及 LP Scanner（LP 质量评估）。上述能力均依赖统一、可授权拉取的行情底表，以及计算 Scanner 指标所需的盘口（及部分成交 / 拒单）原始字段。目前各业务方难以稳定、合规地获取「公司全部在交易商品 × Quote Hub 全部 LP」的全历史与实时 tick，并与公司其他数据域对齐。

**需求目的：**

- **解决什么问题：**  
  1）无法将公司 MT / 报价 API 报价与各 LP 市场报价在统一底表上对齐比较（价差、陈旧、交叉盘等）；  
  2）LP Scanner 核心指标（有效价差、深度、成交率、拒单、滑点、延迟、报价完整性、可用性等）缺少可回测、可增量同步的原始数据；  
  3）全历史与实时数据分散，缺少 Databricks 统一入库、权限管控与跨系统对齐入口。

- **解决方案：**  
  由 DPI 在 Databricks 落库（物理表可拆分），并提供逻辑统一视图作为自研应用主入口；覆盖公司全部在交易商品及 Quote Hub 全部 LP 的 tick / 盘口数据。**全历史与实时（含近实时）均须交付**；自研应用可通过只读账号按时间窗、symbol、LP、region 做全历史回灌与持续增量拉取。LP Scanner 最终评分由自研计算，DPI 仅需提供原始字段。

---

## 2. 产出表 / 指标

### 2.1 主表（盘口 / Tick）

**表名：** `fact_quote_hub_book`（物理事实表建议名；对外统一入口见 `vw_lp_market_unified`）

**时效：** 离线 + 实时（含近实时）

**更新频率：** 实时（或分钟级微批，须书面承诺 SLA）；历史分区按日可查

**主键：** `region` + `lp_source` + `symbol` + `quote_time` + `sequence`（若无 `sequence`，则以 `received_time` + `event_id` 等价唯一键；最终以 DPI 字段字典为准）

**重刷周期：** **全历史（数仓有存即须可查，不做近 7/30 天截断）**；删除前须提前通知需求方。首次接入须支持一次性全量回灌。

**表结构：**

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `event_id` / `row_id` | 唯一行标识 | 一行一条 book 快照或可还原快照的增量 | Quote Hub History / 实时采集 | string / bigint | Hub event id 或生成 | 保证可追溯；建议全局唯一 |
| `region` | Quote Hub 区域 | 固定四值 | Quote Hub Catalog / book | string | region | 取值：`London` / `Hong Kong` / `tokyo` / `New York`；大小写与 Hub 一致；不得四区合并 |
| `lp_source` | LP / 报价源名称 | 与 Hub source 完全一致 | Quote Hub Catalog / book | string | source | 大小写敏感，如 `OneZero_DMA`、`BinanceFutureUSDM` |
| `symbol` | Hub 品种代码 | 与 Hub catalog 一致 | Quote Hub Catalog / book | string | symbol | — |
| `company_symbol` | 公司内部品种 | 内部 symbol ↔ Hub 映射 | 公司交易目录 + Hub catalog | string | 映射结果 | 一对多允许；映射不上可空 |
| `quote_time` | 源侧报价时间 | UTC | Quote Hub book | timestamp（微秒/纳秒） | quote_time | 统一 UTC；精度尽量保留 |
| `send_time` | 源发出时间 | UTC；有则存 | Quote Hub book | timestamp | send_time | 无则空 |
| `received_time` | Hub / 采集收到时间 | UTC | Quote Hub book | timestamp | received_time | — |
| `ingest_time` | 写入 Databricks 时间 | 仓侧写入时刻 | 管道 | timestamp | — | 用于实时增量 watermark |
| `correlation_id` | 与 Snapshot 关联 id | 有则存 | Quote Hub book | string | correlation_id | — |
| `price_exponent` | 价格指数 | mantissa 还原用 | Quote Hub book | int | price_exponent | `price = mantissa * 10^price_exponent`（规则写入字段字典） |
| `size_exponent` | 数量指数 | mantissa 还原用 | Quote Hub book | int | size_exponent | 同上 |
| `bid_prices` | 买盘各档价格 | 最优档在前；多档 | Quote Hub book | array&lt;decimal&gt; 或等价 | bid prices | **深度指标需要多档，不得仅 mid** |
| `bid_sizes` | 买盘各档数量 | 与 bid_prices 对齐 | Quote Hub book | array&lt;decimal&gt; 或等价 | bid sizes | — |
| `ask_prices` | 卖盘各档价格 | 最优档在前；多档 | Quote Hub book | array&lt;decimal&gt; 或等价 | ask prices | — |
| `ask_sizes` | 卖盘各档数量 | 与 ask_prices 对齐 | Quote Hub book | array&lt;decimal&gt; 或等价 | ask sizes | — |
| `book_depth` | 档位数 | 如 1 / 5 / 10 | Quote Hub book 或派生 | int | — | 建议 |
| `is_snapshot` | 是否全量快照 | 存在增量时必备 | Quote Hub book | boolean | — | — |
| `sequence` | 消息序号 | 缺口检测 | Quote Hub book | bigint | sequence | 强烈建议 |
| `msg_type` | 消息类型 | 缺口 / 会话诊断 | Quote Hub book | string | msg_type | 强烈建议 |

### 2.2 统一视图（对外大表入口）

**表名：** `vw_lp_market_unified`

**时效：** 同主表（离线 + 实时）

**更新频率：** 同主表

**主键：** 同 `fact_quote_hub_book` 行键；执行字段为 left join 附加列

**重刷周期：** 同主表全历史

**说明：** 以 book 行为主；按 `(region, lp_source, company_symbol, time)` 规则 left join 最近执行事件或同窗聚合（join 容差如 ±N ms，须文档写明）。无执行库时执行列可为空，视图仍须交付。

**表结构（在 2.1 全部字段基础上增加；下列为执行侧附加列）：**

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `order_id` | 订单号 | 与行情对齐的订单 | 执行 / FIX 仓（若有） | string | order_id | 【需 DPI】无执行库则空 |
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

### 2.3 维度表

#### `dim_company_tradable`（公司在交易 / 可报价商品）

**时效：** 离线  
**更新频率：** 每天（建议快照 + 变更轨迹）  
**主键：** `company_symbol`（+ `as_of_date` 若按日快照）  
**重刷周期：** 全历史快照保留  

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `company_symbol` | 公司内部品种 | 官方交易目录 | MT / 产品中心 / 报价目录 | string | — | 【需 DPI】权威清单 |
| `bare_symbol` | 裸符号 | 去后缀 | 同上或派生 | string | — | — |
| `asset_class` | 资产类别 | 外汇 / 贵金属 / 指数 / 股票 CFD / 加密 / 原油等 | 同上 | string | — | — |
| `contract_spec` | 合约规格 | — | 同上 | string | — | 有则存 |
| `is_24h` | 是否 24h | — | 同上 | boolean | — | — |
| `list_status` | 上下架状态 | 下架仍保留历史 tick | 同上 | string | — | — |
| `mt_server` | 对应 MT / Server | 有则存 | 同上 | string | — | — |
| `as_of_date` | 快照日 | UTC 日 | 管道 | date | — | 每日快照时必备 |

#### `dim_symbol_map`（公司品种 ↔ Quote Hub）

**时效：** 离线  
**更新频率：** 每天（或 catalog 变更时）  
**主键：** `company_symbol` + `region` + `lp_source` + `symbol`  
**重刷周期：** 全历史  

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `company_symbol` | 公司内部品种 | — | 公司目录 | string | — | 一对多允许 |
| `region` | Hub 区域 | 四值之一 | Quote Hub Catalog | string | region | — |
| `lp_source` | Hub source | — | Quote Hub Catalog | string | source | — |
| `symbol` | Hub 品种 | — | Quote Hub Catalog | string | symbol | — |
| `map_status` | 映射状态 | 已映射 / Hub 无此源 等 | 派生 | string | — | 验收用 |

#### `dim_lp_source`（LP × Region 覆盖）

**时效：** 离线  
**更新频率：** 每天（随 Hub catalog）  
**主键：** `region` + `lp_source`  
**重刷周期：** 全历史  

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `region` | 区域 | 四值 | Quote Hub Catalog | string | region | — |
| `lp_source` | LP 名称 | 与 Hub 一致 | Quote Hub Catalog | string | source | — |
| `active_flag` | 是否现网可用 | — | Catalog | boolean | — | — |
| `earliest_book_date` | 最早可查 book 日 | 验收用 | book 元数据 | date | — | 按 LP/region 汇总 |

### 2.4 缺口元数据表

**表名：** `fact_quote_hub_gaps`  
**时效：** 离线  
**更新频率：** 每天  
**主键：** `region` + `lp_source` + `trade_date` + `gap_from`  
**重刷周期：** 与 book 全历史对齐  

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `region` | 区域 | — | Hub `/history/gaps` 或自建 | string | region | — |
| `lp_source` | LP | — | 同上 | string | source | — |
| `trade_date` | 交易日（UTC） | — | 同上 | date | — | — |
| `gap_from` | 缺口起始 | — | 同上 | timestamp | — | — |
| `gap_to` | 缺口结束 | — | 同上 | timestamp | — | — |
| `gap_reason` | 缺口原因 | 未采集 / 源静默 / 权限等 | 同上 | string | — | 可知则填 |

### 2.5 衍生列（可选物化；【自研可产】）

下列字段自研可自 book 计算；DPI 可不建。若物化进大表，请标注计算版本。

| 新字段名称 | 中文含义 | 计算口径 | 来源表 | 字段类型 | 来源字段 | 加工逻辑 |
| --- | --- | --- | --- | --- | --- | --- |
| `bid1` / `ask1` / `mid` | 最优买卖与中间价 | 取一档 | `fact_quote_hub_book` | decimal | bid/ask[0] | 【自研可产】 |
| `spread_abs` / `spread_bps` | 绝对价差 / bps | ask1−bid1 等 | 同上 | decimal | — | 【自研可产】 |
| `depth_notional_at_x` | 目标名义金额深度 | 扫档累加 | 同上 | decimal | 多档 | 【自研可产】 |
| `crossed_book_flag` | 交叉盘 | bid1 ≥ ask1 | 同上 | boolean | — | 【自研可产】 |
| `quote_age_ms` | 报价陈旧度 | 相对墙钟或 received | 同上 | bigint | — | 【自研可产】 |
| `hub_path_latency_ms` | 行情路径延迟 | received−quote | 同上 | bigint | — | 【自研可产】；非下单 RTT |

---

## 3. 模板外补充说明

> 以下内容为模板未覆盖、但对验收与对齐必要的补充，来自业务侧完整需求口径。

### 3.1 必须满足的验收口径（摘要）

| # | 要求 | 说明 |
| --- | --- | --- |
| A | 公司全部正在交易商品 | 见 `dim_company_tradable` |
| B | Quote Hub 全部 LP × 已接商品 | 四 region；LP 以现网 Catalog 为准 |
| C | Tick / 盘口粒度 | 多档 book；可有 trade tick 另表说明 |
| D | 全历史（必须） | 有存即须可查；支持一次性回灌 |
| E | 实时 / 近实时（必须） | 与历史同范围；持续进仓可增量拉取 |
| F | 自研可拉取 | SQL Warehouse / JDBC / API / 只读账号；历史回灌与实时增量均须可用 |
| G | 逻辑统一大表 | `vw_lp_market_unified` 为自研唯一主入口 |

全历史与实时为**并列硬性要求**，不可二选一，不可拆批「先历史后实时」。

### 3.2 非目标（本期不强制）

- 不要求 DPI 计算并交付 LP Scanner 最终评分。  
- 不要求替代 Quote Hub 毫秒级 WebSocket；**不减免** Databricks 实时 / 近实时增量义务。  
- 不要求将自研公网对照价（Yahoo 等）强制入库；若入库须标 `data_origin = self_public`。

### 3.3 LP Scanner 指标 ↔ 原始数据对照

| 指标 | 所需原始数据 | 提供方 |
| --- | --- | --- |
| 有效价差 / 成本 | 盘口 mid/spread；all-in 另需成交价、佣金、加点、融资 | 盘口【需 DPI】；成交与费用【需 DPI】（若有）；加点【自研可产】 |
| 目标单量处深度 | 多档 bid/ask | 【需 DPI】 book |
| 成交率 Fill ratio | 订单与成交结果 | 【需 DPI】 执行；Hub 不具备 |
| 拒单率 + 原因 | 拒单记录、原因码（含 last look） | 【需 DPI】 执行；Hub 不具备 |
| 滑点对称性 | 意向价 / 信号价 vs 成交价、订单类型 | 【需 DPI】 执行；Hub 不具备 |
| 延迟 avg/p95/p99 | quote/send/received；发单→ack→fill | 行情【需 DPI】；订单【需 DPI】；机房探针【自研可产】 |
| 报价完整性 | 连续 book、缺口、冻结、交叉盘 | book+gaps【需 DPI】；规则【自研可产】 |
| 可用性 / 故障切换 | 会话断开、序号空洞、源中断、切换事件 | 日志/心跳【需 DPI】；策略【自研可产】 |

若暂无执行库：请书面确认「本期仅 book」；Fill / 拒单 / 滑点列入二期。**book 全历史与实时仍须按期交付。**

### 3.4 【自研可产】清单（仅口径对齐，不挡交付）

- 对我方 Quote API mid 与市场 mid 的价差 / 陈旧告警  
- 自 book 计算的 spread / 深度 / 交叉盘 / 缺口规则告警  
- LP Scanner 页面编辑型评分、区域 / 产品标签  
- Yahoo / 公开交易所 API 对照拉取  

### 3.5 拉取与 SLA（须书面回复）

| 模式 | 要求 |
| --- | --- |
| 全历史回灌 | 按日期范围批量导出 / SQL 扫描全部已存历史 |
| 实时 / 近实时增量 | 持续进仓；可用 `ingest_time` / watermark 拉增量；日级底线，分钟级为佳，秒级为优 |

请一并提供：catalog.schema.table/view 全名、只读账号申请流程、示例 SQL（全日 / 增量 / 按 symbol·LP·region）、限速与费用说明、两套 SLA（历史完整性 + 实时到达 p95）。

### 3.6 交付物清单

- [ ] 表 / 视图清单与 ER  
- [ ] 字段字典（时区、精度、mantissa 规则）  
- [ ] Symbol / LP / Region 映射表  
- [ ] 各 LP 最早可查日期与缺口表  
- [ ] 实时写入方式与延迟 SLA（书面）  
- [ ] 拉取样例（全历史回灌 + 实时增量各一份）  
- [ ] 是否含执行 / 拒单；若无，书面确认  
- [ ] 与 Quote Hub catalog 对账样例（行数、日覆盖）  

### 3.7 验收标准

1. 抽样 ≥3 region × ≥5 LP × ≥20 公司交易品种，与 Hub `/catalog` + 某日 `/history` 字段对齐、量级同阶。  
2. 公司在交易清单品种能映射到至少一条 Hub 记录，或标注「Hub 无此源」。  
3. 全历史：提供各 LP 最早日期；最早一周与最近一周可查。  
4. 实时：交易时段增量可拉到当日最新进仓数据；延迟不超过书面 SLA；字段与历史对齐。  
5. 自研账号跑通：全历史回灌一次 + 实时增量一次（任一失败不合格）。  
6. 可自 book 计算 spread / 深度 / 交叉盘 / 陈旧；若含执行字段，可样本 join。  

### 3.8 分期

| 期次 | 内容 |
| --- | --- |
| 第一期（同批必须） | book 全历史 + 实时 / 近实时增量 + 映射 + 缺口 + 拉取账号 |
| 第二期 | 执行 / 拒单 / 滑点原始数据并入 `vw_lp_market_unified` |

### 3.9 附录

**LP Scanner 八项指标：** 有效价差/成本；目标单量处深度；成交率；拒单率+原因；滑点对称性；延迟（均值/p95/p99）；报价完整性；可用性/故障切换。

**Quote Hub region：** `London` · `Hong Kong` · `tokyo` · `New York`
