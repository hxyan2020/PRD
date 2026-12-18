# DPI 数据需求说明：Quote Hub Tick / 盘口与 LP Scanner 原始数据（统一大表）

| 项 | 内容 |
| --- | --- |
| 需求方 | 风控 / 报价自研（报价 AI 排查助手、价差告警、LP Scanner） |
| 对接方 | DPI 数据部门 |
| 日期 | 2026-12-18（SGT） |
| 目标 | 在 Databricks 提供逻辑统一的底表（物理表可拆分，须提供统一视图），覆盖公司全部在交易商品及 Quote Hub 全部 LP 的 tick / 盘口数据；**全历史与实时（含近实时）均须交付**；并提供计算 LP Scanner 指标所需的原始字段。自研应用须具备按权限拉取全历史与持续增量的能力。 |

**字段归属标注：**

| 标注 | 含义 |
| --- | --- |
| **【需 DPI】** | 须由数据部门落表或管道提供 |
| **【自研可产】** | 自研侧可计算或已具备；列入本文仅为口径对齐。**不强制 DPI 重复建设**；若 DPI 已有同源且更权威数据，建议一并纳入统一大表 |

---

## 1. 背景与目的

当前业务存在两项能力，均依赖统一、可授权拉取的行情底表：

1. **价差与报价质量监控**  
   须将公司 MT / 报价 API 报价与各 LP 市场报价对齐比较。公司已建设 **Quote Hub**（region：`London` / `Hong Kong` / `tokyo` / `New York`；对接 Binance、OneZero、CMC、Activ、ISPrime、Finalto 等 LP），可提供实时盘口及按日历史 parquet。需求方希望由 **DPI 统一入库 Databricks**，以实现全历史查询、权限管控及与公司其他数据域对齐，避免各业务方分别直连或爬取 Hub。

2. **LP Scanner（LP 质量评估）**  
   须落地的核心指标包括：有效价差、深度、成交率、拒单、滑点、延迟、报价完整性、可用性等。上述指标依赖 **盘口 tick 及（部分）成交 / 拒单原始数据**，不可仅依赖宣传价差。  
   依据 Quote Hub 文档：历史与实时数据主体为 **order book（盘口）**，**不含**成交 tape、拒单及 Last Look。若公司已有 FIX / 执行类数据仓，亦请 DPI 纳入同一「大表」体系（允许多张物理表 + 统一视图，见第 6 节）。

---

## 2. 需求范围与验收口径

### 2.1 必须满足

| # | 要求 | 说明 |
| --- | --- | --- |
| A | **公司全部正在交易的商品** | 以公司交易目录 / 可交易 symbol 清单为准（宜与 MT / 产品中心 / 报价目录同源）。覆盖全部资产类别：外汇、贵金属、指数、股票 / 股票 CFD、加密、原油等。已下架品种可另行标识状态，但其历史 tick **须保留**。 |
| B | **Quote Hub 支持的全部 LP × 全部已接商品** | Region 共四值：`London`、`Hong Kong`、`tokyo`、`New York`。LP 以 Quote Hub Catalog 为权威（示例：Binance、Bybit、CMC、OneZero、OneZero_DMA、Activ、Finalto、ISPrime、StarPrime*、LMAX、Bloomberg、GateIO、Bitget、Hyperliquid、LTP 等；以现网 catalog 为准，可能增减）。 |
| C | **Tick / 盘口数据** | 粒度至少为 **盘口快照或可还原为快照的增量 book**（字段见第 4 节）。若另有 trade tick，请单独说明并纳入。 |
| D | **全历史数据（必须）** | **以数仓实际存量为准，有存即须可查**；不得仅保留近 7 / 30 日。首次接入须支持一次性全量回灌；之后任意历史区间须可查询。某 LP / 某日存在缺口时，须提供缺口元数据（见 4.3）。 |
| E | **实时 / 近实时数据（必须）** | 覆盖范围与全历史一致（商品、LP、region、字段相同），持续写入 Databricks，供自研应用持续拉取。监控、告警及 Scanner 依赖当日持续进仓的新 tick。延迟期望：日级为底线；**分钟级为佳，秒级为优**（须书面承诺 SLA，见第 7 节）。 |
| F | **可供自研应用拉取** | 提供 Databricks 表或视图，以及文档化的拉取方式（SQL Warehouse / JDBC / API / 只读服务账号）。**下列两种模式均须可用**：① 全历史批量回灌；② 实时 / 近实时按时间窗、symbol、LP、region 过滤与增量同步。 |
| G | **逻辑统一大表** | 分析侧须可通过一张宽表或统一视图查询「行情 + 可对齐的执行原始字段」。物理层允许分表，但须提供 **统一视图及主键对齐规则**（见第 6 节）。历史分区与当日实时增量对消费方应表现为**同一套表 / 视图**（或文档明确无缝拼接方式）；禁止历史与实时两套结构且无法对齐。 |

**说明：** 全历史与实时为**并列硬性要求**，不可二选一，亦不可拆为「先历史、后实时」分批验收；验收时两条链路均须可演示。

### 2.2 非目标（本期不强制）

- 不要求 DPI 计算并交付 LP Scanner 最终评分（评分逻辑由自研实现）。  
- 不要求 DPI **替代** Quote Hub 毫秒级 WebSocket（自研仍可能直连 Hub 做超低延迟监控）；但 **Databricks 侧仍须提供实时 / 近实时增量**，作为分析仓、跨系统对齐及不直连 Hub 之应用的统一入口。  
- 不要求将自研从公网 Yahoo / Binance 等拉取的对照价强制入库——见 **【自研可产】**。

---

## 3. 商品与 LP 范围

### 3.1 商品（Symbol）范围 【需 DPI】

须提供并入库：

1. **公司当前可交易 / 正在报价的全量商品列表**（建议每日快照 + 历史变更轨迹）。  
   - 建议字段：内部 symbol、裸符号、资产类别、合约规格、是否 24h、上下架状态、对应 MT / Server 等。  
2. **Quote Hub catalog 中出现过的全部 instrument**（按 `region` + `source` + `symbol`）。  
3. **映射表**：公司内部 symbol ↔ Quote Hub `(region, source, symbol)`（须支持一对多）。

**【自研可产】** 自研侧已有部分「无后缀商品 / 资产类别」映射及价差告警 catalog，可导出供 DPI 对齐；**不可替代**公司官方交易目录与 Hub catalog。

### 3.2 LP / Region 范围 【需 DPI】

- Region 取值固定为：`London` | `Hong Kong` | `tokyo` | `New York`（与 Quote Hub Console 一致）。  
- Source / LP 名称须与 Hub **大小写敏感完全一致**（示例：`OneZero_DMA`、`StarPrimeVantage`、`BinanceFutureUSDM`）。  
- 各 LP 在哪些 region 有数据，以 Hub 为准；表中须以 `region` 列区分，**不得将四区合并为无 region 的单一时间序列**。

**【自研可产】** 自研侧已整理 Hub 四区 LP×品种覆盖分析，可用作验收对照清单；**权威数据仍以 DPI / Hub 入库结果为准**。

---

## 4. Tick / 盘口原始字段

以 Quote Hub History 的 book 字段为**最低信息量模板**（DPI 落库时可做规范化命名，但信息量不得减少）。

### 4.1 盘口 / Tick 主数据 【需 DPI】

每一行表示：**某一时刻、某一 region、某一 LP、某一商品的一条 book 快照（或可还原为快照的增量）**。

| 字段（建议英文列名） | 含义 | 必备性 |
| --- | --- | --- |
| `event_id` / `row_id` | 唯一行标识 | 建议 |
| `region` | London / Hong Kong / tokyo / New York | 必备 |
| `lp_source` | Quote Hub source 名称 | 必备 |
| `symbol` | Hub 品种名（与 catalog 一致） | 必备 |
| `company_symbol` | 映射后的公司内部品种；无法映射时可为空 | 强烈建议 |
| `quote_time` | 源侧报价时间（UTC；精度宜为纳秒或微秒） | 必备 |
| `send_time` | 源发出时间（若有） | 有则存 |
| `received_time` | Hub / 采集侧收到时间 | 必备 |
| `ingest_time` | 写入 Databricks 的时间 | 建议 |
| `correlation_id` | 与 Snapshot 关联 id | 有则存 |
| `price_exponent` / `size_exponent` | 价格 / 数量指数 | 必备（若仍使用 mantissa） |
| `bid_prices` / `bid_sizes` | 买盘各档（最优档在前） | 必备 |
| `ask_prices` / `ask_sizes` | 卖盘各档（最优档在前） | 必备 |
| `book_depth` | 档位数（如 1 / 5 / 10） | 建议 |
| `is_snapshot` | 是否全量快照 | 存在增量时必备 |
| `sequence` / `msg_type` | 序号、消息类型（用于缺口检测） | 强烈建议 |

价格还原规则须在字段字典中写明，例如：`price = mantissa * 10^price_exponent`。

若已存在「最优一档 tick」窄表，可保留；**LP Scanner 深度指标需要多档盘口**，不得仅提供 mid。

### 4.2 衍生列（可物化或视图）【自研可产 / DPI 可选】

下列字段自研侧可自 book 计算；若 DPI 物化进大表以便数仓用户使用，建议提供并标注计算版本：

| 字段 | 含义 | 标注 |
| --- | --- | --- |
| `bid1` / `ask1` / `mid` | 最优买卖价与中间价 | 【自研可产】 |
| `spread_abs` / `spread_bps` | 绝对价差 / bps | 【自研可产】 |
| `depth_notional_at_x` | 扫至某名义金额的均价 / 深度 | 【自研可产】 |
| `crossed_book_flag` | 买一 ≥ 卖一 | 【自研可产】 |
| `quote_age_ms` | 相对墙钟或 `received_time` 的陈旧度 | 【自研可产】（依赖时钟） |
| `hub_path_latency_ms` | `received_time - quote_time` | 【自研可产】（仅行情路径，非下单 RTT） |

### 4.3 缺口 / 质量元数据 【需 DPI】

Quote Hub 提供 `/history/gaps`。请同步或自建等价缺口表：

| 字段 | 含义 |
| --- | --- |
| `region`, `lp_source`, `trade_date`（UTC 日） | 所属交易日 |
| `gap_from` / `gap_to` | 缺失区间 |
| `gap_reason` | 原因（未采集 / 源静默 / 权限等，若可知） |

无缺口表则无法验收全历史完整性。

---

## 5. LP Scanner 指标与原始数据对照

下列为 LP Scanner 须落地的核心指标。需求方仅要求**原始数据**；指标计算由自研侧完成。

| 指标 | 所需原始数据 | 提供方 |
| --- | --- | --- |
| **有效价差 / 成本** | 盘口 mid / spread；若计算 all-in，另需成交价、佣金、加点、融资 | 盘口 【需 DPI】；成交与费用 【需 DPI】（若有执行库）；加点规则 【自研可产】 |
| **目标单量处深度** | 多档 bid / ask 的 price + size | 【需 DPI】 book |
| **成交率 Fill ratio** | 订单与成交结果（是否完全成交） | 【需 DPI】 执行 / FIX；**Hub 不具备** |
| **拒单率 + 原因** | 拒单记录、原因码（含 last look） | 【需 DPI】 执行；**Hub 不具备** |
| **滑点对称性** | 下单意向价 / 信号价 vs 成交价，订单类型 | 【需 DPI】 执行；**Hub 不具备** |
| **延迟 avg / p95 / p99** | 行情：`quote` / `send` / `received`；订单：发单 → ack → fill 时间戳 | 行情路径 【需 DPI】 book 时间戳；订单 RTT 【需 DPI】 执行；机房探针 【自研可产】 |
| **报价完整性** | 连续 book、缺口、冻结、交叉盘 | book + gaps 【需 DPI】；规则判定 【自研可产】 |
| **可用性 / 故障切换** | 会话断开、序号空洞、源中断、切换事件 | Hub / 桥接日志或采集心跳 【需 DPI】；切换策略 【自研可产】 |

### 5.1 执行类原始字段（纳入大表体系）【需 DPI】

若公司已有订单 / 成交仓，请提供可与行情对齐的字段（可物理分表，见第 6 节），至少包括：

| 字段 | 含义 |
| --- | --- |
| `order_id` / `exec_id` | 订单与成交标识 |
| `company_symbol` / `lp_source` / `region` | 对齐键 |
| `side` / `order_type` | 买卖方向、市价 / 限价 / 止损等 |
| `request_price` / `request_size` | 请求价量 |
| `fill_price` / `fill_size` / `fill_time` | 成交 |
| `reject_flag` / `reject_code` / `reject_time` | 拒单 |
| `last_look_flag`（若有） | 是否 last look |
| `slippage` | 可不预计算；提供原始价即可由自研计算 |

**若暂无执行库：** 请书面确认「本期仅能提供 book」；Fill / 拒单 / 滑点将列入后续迭代。**book 全历史与实时仍须按期交付。**

### 5.2 自研已可产生、仅需口径对齐 【自研可产】

- 对我方 Quote API mid 与市场 mid 的价差告警、陈旧告警  
- 自 book 计算的 spread / 深度 / 交叉盘 / 缺口规则告警  
- LP Scanner 页面上的编辑型评分、区域 / 产品标签（非行情事实）  
- 自 Yahoo / 公开交易所 API 的对照拉取（非正式 LP Hub 源）

上述内容**不构成** DPI 交付 book 大表的前置条件；列入本文旨在避免重复建设与口径冲突。

---

## 6. 统一大表落表建议

「整合进一个大表」指：**分析时可经单一入口查全所需字段**。推荐实现如下。

### 6.1 推荐方案

1. **事实表 A：`fact_quote_hub_book`** — 第 4 节盘口数据（含全历史与持续增量；分区：`region` + UTC 日）。  
2. **事实表 B：`fact_lp_execution`**（若有）— 第 5.1 节。  
3. **维度表：`dim_symbol_map`、`dim_lp_source`、`dim_company_tradable`**。  
4. **统一视图：`vw_lp_market_unified`**（对外「大表」）  
   - 以 book 行为主；按 `(region, lp_source, company_symbol, time)` 规则 **left join** 最近执行事件或同窗聚合。  
   - 文档须写明 join 容差（例如 ±N ms）与主键定义。

若执行数据短期不可用，视图可仅含 book + 维度，执行相关列预留为空。

### 6.2 分区与保留

- 按 **UTC 日** 分区；`region`、`lp_source` 作为常用过滤列。  
- **保留策略：以实际存量全量保留**（或公司合规允许的最长期限）；删除前须提前通知需求方。  
- 体量参考：Hub 文档称繁忙源单日 book 可达数 GB 级——请 DPI 评估存储与拉取配额。

---

## 7. 全历史与实时拉取方式 【需 DPI】

**覆盖范围相同，时效要求不同：** 全历史与实时所覆盖的商品 / LP / region / 字段必须一致；差异仅在于可查询的历史深度，以及最新一条数据的到达延迟。

| 模式 | 用途 | 要求 |
| --- | --- | --- |
| **全历史回灌** | 首次接入、回测、事故复盘 | 可按日期范围批量导出 / SQL 扫描**全部已存历史**；有存即须可查 |
| **实时 / 近实时增量** | 监控、告警、当日 Scanner、持续同步至自研库 | 新 tick **持续进仓**；自研侧可通过 watermark / `ingest_time` / 分区扫描拉取增量。**日级为底线；分钟级为佳；秒级为优**——须书面承诺可达到的延迟 SLA |

请提供：

- Databricks **catalog.schema.table / view** 全名（历史与实时是否同表、如何区分，须文档说明）  
- 只读服务账号 / Token 申请流程  
- 示例 SQL：① 拉取某日全量；② 拉取自某 `ingest_time` 起的增量；③ 按 symbol / LP / region 过滤  
- 速率限制、并发及费用注意事项  
- **两套延迟 SLA（均须书面给出）：**  
  - 历史完整性：例如「T+0 日终后 N 小时可查完整日」  
  - 实时到达：例如「流式 / 微批延迟 &lt; X 分钟（p95）」  

**【自研可产】** 自研侧可继续直连 Quote Hub WebSocket 做毫秒级监控；**不减免** Databricks 交付实时 / 近实时增量的义务。自研应用以 Databricks 为跨团队共享权威仓，并须具备全历史回灌能力。

---

## 8. 交付物清单

请 DPI 勾选并回复：

- [ ] 表 / 视图清单与 ER 说明  
- [ ] 字段字典（含时区、精度、mantissa 规则）  
- [ ] Symbol / LP / Region 映射表  
- [ ] 历史最早日期（按 LP / region）与缺口表  
- [ ] 实时 / 近实时写入方式与延迟 SLA（书面）  
- [ ] 权限与拉取样例（**全历史回灌 + 实时增量各一份**）  
- [ ] 是否包含执行 / 拒单数据；若无，书面确认范围  
- [ ] 与 Quote Hub catalog 的对账报告样例（行数、日覆盖）  

---

## 9. 验收标准

1. 随机抽取 **不少于 3 个 region × 5 个 LP × 20 个公司交易品种**，与 Quote Hub `/catalog` 及某日 `/history` 对照，**字段可对齐、量级同阶**。  
2. 公司「正在交易」清单中的品种，**能映射到至少一条** Hub 记录，或明确标注「Hub 无此源」。  
3. **全历史：** 提供各 LP 最早可查日期；抽样最早一周与最近一周均可查询。  
4. **实时：** 在交易时段抽查，自研账号按增量 SQL 可拉取**当日最新进仓数据**；延迟不超过 DPI 书面 SLA；字段与历史表 / 视图对齐。  
5. 自研账号须跑通：**全历史回灌一次 + 实时增量拉取一次**（任一失败则不合格）。  
6. 可自 book 计算：spread、深度、交叉盘、陈旧度；若文档声明含执行类字段，须可完成样本 join。  

---

## 10. 分期与联系

| 项 | 内容 |
| --- | --- |
| 需求方 | 报价 / 风控自研（价差告警 + LP Scanner） |
| 上游参考 | Hytech Quote Hub（Console Developers + History 文档）；LP Scanner 指标见内部《CFD 经纪商如何测试 LP 质量》 |
| 第一期（必须同批交付） | book 全历史 + 实时 / 近实时增量 + 映射 + 缺口 + 拉取账号（历史与实时不得拆批） |
| 第二期 | 执行 / 拒单 / 滑点原始数据并入统一视图 |

若 DPI 将数据拆为多张物理表，仍须提供第 6 节 **`vw_lp_market_unified`（或同等统一视图）**，作为自研应用的唯一主入口。

---

## 附录 A — LP Scanner 八项指标（中英对照）

1. 有效价差 / 成本 — Effective spread / cost  
2. 目标单量处深度 — Depth at ticket size  
3. 成交率 — Fill ratio  
4. 拒单率 + 原因 — Reject rate + reasons  
5. 滑点对称性 — Slippage symmetry  
6. 延迟（均值 / p95 / p99）— Latency  
7. 报价完整性 — Quote integrity  
8. 可用性 / 故障切换 — Uptime / failover  

## 附录 B — Quote Hub region

`London` · `Hong Kong` · `tokyo` · `New York`

非 Quote Hub、由自研拉取的公开源（Yahoo 等）**不要求** DPI 按 region 入库；若入库，请单独标记 `data_origin = self_public`，以免与 Hub LP 混淆。
