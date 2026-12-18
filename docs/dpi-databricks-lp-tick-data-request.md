# DPI 数据需求说明：Quote Hub Tick / 盘口 + LP Scanner 原始数据（统一大表）

**需求方：** 风控 / 报价自研（报价 AI 排查助手、价差告警、LP Scanner）  
**对接方：** DPI 数据部门  
**日期：** 2026-12-18（SGT）  
**目标一句话：** 请在 Databricks 提供一张（或逻辑上可当一张用的）**统一底表**，覆盖公司在交易商品 + Quote Hub 全部 LP 的 **tick / 盘口历史与近实时数据**，并包含算 LP Scanner 指标所需的**原始字段**；我们的自研应用要能按权限**持续拉取**（含全历史，只要你们库里有）。

文中标注：

- **【需 DPI】** — 请数据部门落表 / 管道提供  
- **【自研可产】** — 我们工具自己能算或已有，写入需求是为对齐口径；**可不强制 DPI 重复建设**，但若 DPI 已有同源更权威数据，欢迎一并进大表  

---

## 1. 背景（为什么要这张表）

我们正在做两件事，都卡在「没有统一、可拉的行情底表」上：

1. **价差 / 报价质量监控**  
   需要把「我们 MT/报价 API 的价」和「市场上各 LP 的价」对齐比较。公司已有 **Quote Hub**（按 London / Hong Kong / tokyo / New York 分 region，对接 Binance、OneZero、CMC、Activ、ISPrime、Finalto 等 LP）。Hub 能出实时盘口和按日历史 parquet，但我们希望 **DPI 统一入库到 Databricks**，方便全历史查询、权限和与公司其它数据对齐，而不是每个业务方自己爬 Hub。

2. **LP Scanner（LP 质量评估）**  
   工具里列了要落地的核心指标（有效价差、深度、成交率、拒单、滑点、延迟、报价完整性、可用性等）。这些指标**不能只靠宣传价差**，需要 **盘口 tick +（部分）成交/拒单原始数据**。  
   Quote Hub 文档明确：历史/实时主要是 **order book（盘口）**，**没有**成交 tape、拒单、Last Look。成交类字段若公司有 FIX/执行库，也请 DPI 并进同一套「大表」体系（可用多张物理表 + 统一视图，见第 6 节）。

---

## 2. 我们要什么（验收口径）

### 2.1 必须满足

| # | 要求 | 说明 |
| --- | --- | --- |
| A | **公司全部正在交易的商品** | 以公司交易目录 / 可交易 symbol 清单为准（MT/产品中心/报价目录同源更好）。含所有资产：外汇、贵金属、指数、股票/股票 CFD、加密、原油等。下架的可另标，但历史 tick **仍保留**。 |
| B | **Quote Hub 支持的全部 LP × 全部已接商品** | 四个 region：`London`、`Hong Kong`、`tokyo`、`New York`。LP 以 Quote Hub Catalog 为准（如 Binance、Bybit、CMC、OneZero、OneZero_DMA、Activ、Finalto、ISPrime、StarPrime*、LMAX、Bloomberg、GateIO、Bitget、Hyperliquid、LTP…——以 Hub 现网 catalog 为权威，会增减）。 |
| C | **Tick / 盘口数据** | 至少到 **盘口快照或增量 book** 粒度（见第 4 节字段）。有 trade tick 更好，单独说明。 |
| D | **全历史** | **库里有多久就要多久**；不要只留近 7/30 天。若某 LP/某日有缺口，要有缺口元数据（见 4.3）。 |
| E | **可供自研应用拉取** | Databricks 表或视图 + 文档化的拉取方式（SQL Warehouse / JDBC / API / 分享给服务账号）。支持：按时间窗、按 symbol、按 LP、按 region **过滤与增量同步**；并支持 **一次性回灌全历史**。 |
| F | **逻辑上「一张大表」** | 业务侧希望用一张宽表或一个统一视图把「行情 + 能对齐的执行原始字段」拼在一起查。物理上可分表，但必须提供 **统一视图 / 主键对齐规则**（见第 6 节）。 |

### 2.2 非目标（本次不强制）

- 不要求 DPI 替我们算好 LP Scanner 的最终分数（那是自研逻辑）。  
- 不要求替换 Quote Hub 实时 WS（我们仍可能直连 Hub 做毫秒级监控）；**Databricks 是分析、回测、全历史与跨系统对齐的权威仓**。  
- 不要求把公网 Yahoo/Binance 我们自己拉的对照价强制进仓——见 **【自研可产】**。

---

## 3. 商品与 LP 范围（直白版）

### 3.1 商品（Symbol）范围 【需 DPI】

请提供并进表：

1. **公司当前可交易 / 正在报价的全量商品列表**（建议每日快照 + 历史变更）。  
   - 字段建议：内部 symbol、裸符号、资产类别、合约规格、是否 24h、上下架状态、对应 MT/Server 等。  
2. **Quote Hub catalog 中出现过的全部 instrument**（按 region + source + symbol）。  
3. **映射表**：公司内部 symbol ↔ Quote Hub `(region, source, symbol)`（一对多要允许）。  

**【自研可产】** 我们已有部分「无后缀商品 / 资产类别」映射和价差告警 catalog；可导出给 DPI 对齐，**但不能替代**公司官方交易目录与 Hub catalog。

### 3.2 LP / Region 范围 【需 DPI】

- Region 四值固定：`London` | `Hong Kong` | `tokyo` | `New York`（与 Quote Hub Console 一致）。  
- Source / LP 名称必须与 Hub **大小写敏感完全一致**（例如 `OneZero_DMA`、`StarPrimeVantage`、`BinanceFutureUSDM`）。  
- 每个 LP 在哪些 region 有数，以 Hub 为准；表里用 `region` 列区分，**不要把四区糊成一条无 region 的序列**。

**【自研可产】** 我们已整理过 Hub 四区 LP×品种覆盖分析；可作验收对照清单，**权威仍以 DPI/Hub 入库为准**。

---

## 4. Tick / 盘口：要存哪些原始字段

Quote Hub History 的 book 字段是我们的**最低要求模板**（DPI 落库时可规范化，但信息量不能少）。

### 4.1 盘口 / Tick 主数据 【需 DPI】

每一行 = **某一时刻、某一 region、某一 LP、某一商品的一条 book 快照（或可还原成快照的增量）**。

| 字段（建议英文列名） | 含义（白话） | 必备 |
| --- | --- | --- |
| `event_id` / `row_id` | 唯一行号 | 建议 |
| `region` | London / Hong Kong / tokyo / New York | 必备 |
| `lp_source` | Quote Hub 的 source 名 | 必备 |
| `symbol` | Hub 品种名（与 catalog 一致） | 必备 |
| `company_symbol` | 映射后的公司内部品种；映射不上可空 | 强烈建议 |
| `quote_time` | 源侧报价时间（UTC，尽量纳秒或微秒） | 必备 |
| `send_time` | 源发出时间（若有） | 有则存 |
| `received_time` | Hub / 采集侧收到时间 | 必备 |
| `ingest_time` | 写入 Databricks 的时间 | 建议 |
| `correlation_id` | 与 Snapshot 关联 id | 有则存 |
| `price_exponent` / `size_exponent` | 价格/数量指数 | 必备（若仍用 mantissa） |
| `bid_prices` / `bid_sizes` | 买盘各档（最优在前） | 必备 |
| `ask_prices` / `ask_sizes` | 卖盘各档（最优在前） | 必备 |
| `book_depth` | 档位数（如 1/5/10） | 建议 |
| `is_snapshot` | 是否全量快照 | 若有增量则必备 |
| `sequence` / `msg_type` | 序号、消息类型（便于缺口检测） | 强烈建议 |

价格还原约定需文档写清，例如：`price = mantissa * 10^price_exponent`。

若你们已有「最优一档 tick」窄表，也请保留；**LP Scanner 深度指标需要多档**，不能只有 mid。

### 4.2 衍生列（可物化，也可视图）【自研可产 / DPI 可选】

下面这些我们**自己也能从 book 算**；若 DPI 物化进大表更方便数仓用户，欢迎提供，并标明计算版本：

| 字段 | 含义 | 标注 |
| --- | --- | --- |
| `bid1` / `ask1` / `mid` | 最优买卖与中间价 | 【自研可产】 |
| `spread_abs` / `spread_bps` | 绝对价差 / bps | 【自研可产】 |
| `depth_notional_at_x` | 扫到某名义金额的均价/深度 | 【自研可产】 |
| `crossed_book_flag` | 买一≥卖一 | 【自研可产】 |
| `quote_age_ms` | 相对墙钟或 received 的陈旧度 | 【自研可产】（依赖时钟） |
| `hub_path_latency_ms` | `received_time - quote_time` | 【自研可产】（仅行情路径，不是下单 RTT） |

### 4.3 缺口 / 质量元数据 【需 DPI】

Quote Hub 有 `/history/gaps`。请同步或自建：

| 字段 | 含义 |
| --- | --- |
| `region`, `lp_source`, `trade_date`（UTC 日） | 哪一天 |
| `gap_from` / `gap_to` | 缺失区间 |
| `gap_reason` | 未采集 / 源静默 / 权限等（若可知） |

没有缺口表，全历史「是否完整」无法验收。

---

## 5. LP Scanner 指标 ↔ 需要的原始数据

下列是 LP Scanner「需落地的核心指标」。我们只要**原始数据**；指标计算在自研侧完成。

| 指标 | 需要什么原始数据 | 谁提供 |
| --- | --- | --- |
| **有效价差 / 成本** | 盘口 mid/spread；若算 all-in，还需成交价、佣金、加点、融资 | 盘口 【需 DPI】；成交与费用 【需 DPI】（若有执行库）；加点规则 【自研可产】 |
| **目标单量处深度** | 多档 bid/ask price+size | 【需 DPI】 book |
| **成交率 Fill ratio** | 订单与成交结果（是否完全成交） | 【需 DPI】 执行/FIX；**Hub 没有** |
| **拒单率 + 原因** | 拒单记录、原因码（含 last look） | 【需 DPI】 执行；**Hub 没有** |
| **滑点对称性** | 下单意向价 / 信号价 vs 成交价，订单类型 | 【需 DPI】 执行；**Hub 没有** |
| **延迟 avg/p95/p99** | 行情：`quote/send/received`；订单：发单→ack→fill 时间戳 | 行情路径 【需 DPI】 book 时间戳；订单 RTT 【需 DPI】 执行；我们机房探针 【自研可产】 |
| **报价完整性** | 连续 book、缺口、冻结、交叉盘 | book+gaps 【需 DPI】；规则判定 【自研可产】 |
| **可用性 / 故障切换** | 会话断开、序号空洞、源中断、切换事件 | Hub/桥接日志或采集心跳 【需 DPI】；切换策略 【自研可产】 |

### 5.1 执行类原始字段（请并进「大表体系」）【需 DPI】

若公司已有订单/成交仓，请提供可与行情对齐的字段（可物理分表，见第 6 节），至少：

| 字段 | 含义 |
| --- | --- |
| `order_id` / `exec_id` | 订单与成交 id |
| `company_symbol` / `lp_source` / `region` | 对齐键 |
| `side` / `order_type` | 买卖、市价/限价/止损等 |
| `request_price` / `request_size` | 请求价量 |
| `fill_price` / `fill_size` / `fill_time` | 成交 |
| `reject_flag` / `reject_code` / `reject_time` | 拒单 |
| `last_look_flag`（若有） | 是否 last look |
| `slippage` 可不预计算 | 我们可自算；给原始价即可 |

**若暂时没有执行库：** 请在回复里明确「仅能提供 book」；我们会把 Fill/拒单/滑点标为后续迭代，但 **book 全历史仍必须交付**。

### 5.2 我们自研已能产生、仅需口径对齐 【自研可产】

- 对我方 Quote API mid 与市场 mid 的价差告警、陈旧告警  
- 从 book 算出的 spread / 深度 / 交叉盘 / 缺口规则告警  
- LP Scanner 页面上的**编辑型**评分、区域/产品标签（非行情事实）  
- 与 Yahoo / 公开交易所 API 的对照拉取（非正式 LP Hub 源）

这些**不挡** DPI 交付 book 大表；写出来是避免重复建设或口径打架。

---

## 6. 「一张大表」怎么理解（给 DPI 的落表建议）

业务说法「整合进一个大表」= **分析时一张表能查全**。推荐实现：

### 方案（推荐）

1. **事实表 A：`fact_quote_hub_book`** — 第 4 节盘口全历史（分区：`region` + UTC 日）。  
2. **事实表 B：`fact_lp_execution`**（若有）— 第 5.1 节。  
3. **维度表：`dim_symbol_map`、`dim_lp_source`、`dim_company_tradable`**。  
4. **统一视图：`vw_lp_market_unified`**（「大表」）  
   - 以 book 行为主；按 `(region, lp_source, company_symbol, time)` 规则 **left join** 最近执行事件或同窗聚合。  
   - 文档写清 join 容差（例如 ±N ms）与主键。

若执行数据短期没有，视图仍可只含 book + 维度，列预留执行字段为空。

### 分区与保留

- 按 **UTC 日** 分区；region、lp_source 作常用过滤列。  
- **保留策略：有多久留多久**（或公司合规允许的最长）；删除需提前通知需求方。  
- 预估体量：Hub 文档称忙源「单日可达数 GB」级 book——请 DPI 评估存储与拉取配额。

---

## 7. 实时 / 近实时拉取方式 【需 DPI】

我们需要两种模式：

| 模式 | 用途 | 期望 |
| --- | --- | --- |
| **全历史回灌** | 首次接入、重跑回测 | 能按日期范围批量导出/SQL 扫描全历史 |
| **持续增量** | 自研应用定时或流式同步 | 日级必达；能到分钟/秒级更好（说明延迟 SLA） |

请提供：

- Databricks **catalog.schema.table/view** 全名  
- 只读服务账号 / Token 申请流程  
- 示例 SQL（按天、按 symbol、按 LP）  
- 速率限制、并发、费用注意事项  
- 数据延迟 SLA（例如 T+0 日终后 N 小时可查完整日；流式延迟 &lt; X 分钟）

**【自研可产】** 我们也可继续直连 Quote Hub WS 做秒级监控；**不替代** Databricks 作为全历史与跨团队共享底表。

---

## 8. 交付物清单（请 DPI 勾选回复）

- [ ] 表/视图清单与 ER 说明  
- [ ] 字段字典（含时区、精度、mantissa 规则）  
- [ ] Symbol / LP / Region 映射表  
- [ ] 历史最早日期（按 LP/region）与缺口表  
- [ ] 权限与拉取样例  
- [ ] 是否包含执行/拒单数据；若无，书面确认范围  
- [ ] 与 Quote Hub catalog 的对账报告（行数、日覆盖）一份样例  

---

## 9. 验收标准（我们怎么认定「合格」）

1. 随机抽 **≥3 个 region × ≥5 个 LP × ≥20 个公司交易品种**，与 Quote Hub `/catalog` + 某日 `/history` 抽查 **字段可对上、量级同阶**。  
2. 公司「正在交易」清单中的品种，**能映射到至少一条** Hub 或明确标注「Hub 无此源」。  
3. 全历史：返回「各 LP 最早日期」；我们抽样最早一周与最近一周均可查。  
4. 自研账号能跑通：全历史拉取 + 增量拉取各一次。  
5. 用 book 能算出：spread、深度、交叉盘、陈旧；文档中执行类字段若存在，能样本 join。  

---

## 10. 联系与迭代

- 需求方：报价 / 风控自研（价差告警 + LP Scanner）  
- 上游参考：Hytech Quote Hub（Console Developers + History 文档）；LP Scanner 指标见内部《CFD 经纪商如何测试 LP 质量》  
- 第一期：**book 全历史 + 映射 + 缺口 + 拉取账号** 必须有  
- 第二期：执行/拒单/滑点原始数据并入统一视图  

如 DPI 希望拆成多张物理表，可以，但请仍提供第 6 节的 **`vw_lp_market_unified`（或同等大表视图）** 作为我们对自研应用的唯一主入口。

---

## 附录 A — LP Scanner 八项指标（中英对照，便于会上对齐）

1. 有效价差 / 成本 — Effective spread / cost  
2. 目标单量处深度 — Depth at ticket size  
3. 成交率 — Fill ratio  
4. 拒单率 + 原因 — Reject rate + reasons  
5. 滑点对称性 — Slippage symmetry  
6. 延迟（均值 / p95 / p99）— Latency  
7. 报价完整性 — Quote integrity  
8. 可用性 / 故障切换 — Uptime / failover  

## 附录 B — Quote Hub region（必须带地区）

`London` · `Hong Kong` · `tokyo` · `New York`  

非 Quote Hub、我们自己拉的公开源（Yahoo 等）**不要求** DPI 按 region 入库；若入库请单独标记 `data_origin = self_public`，避免和 Hub LP 混淆。
