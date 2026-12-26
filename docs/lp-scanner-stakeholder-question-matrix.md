# LP Scanner / Quote Hub 接入 — 三方问题总表（详尽版）

**说明：**  
- **责任人** = 应对该问题拍板或答复的团队。  
- **状态** = `待问`（会上提出） / `已有结论`（不必再问，仅作对齐核对）。  
- **问题陈述** = 我们想弄清什么、为何重要、期望对方给什么形式的答复。  
- **已有结论 / 待确认内容** = 文档或自研侧已掌握的事实（尽量写全）；若仍为待问，则写清「已知片段 + 缺口 + 期望答复」。  
- 依据：Quote Hub Console Developers + History 文档、四区 catalog 解析、LP Scanner 需求、自研 EKS 迁移材料（2026-12-18 SGT）。

---

## 总览

| 责任人 | 范围 |
| --- | --- |
| **Quote Hub 开发团队**（Hytech Hub） | API、商品/LP 覆盖、字段是否支持、实时/历史行为、应用侧协议 |
| **数据团队（DPI）** | Databricks 统一底表、全历史/实时调取、权限与 SLA |
| **System Security / 云端运维** | EKS 部署、出网、密钥、Web 防护、S3/状态桶等安全与基础设施 |

---

## 1. Quote Hub 开发团队

### 1.1 已有结论（会上只核对，不重复追问细节）

| ID | 主题 | 问题陈述 | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| QH-01 | 实时协议 | 自研 / Scanner 要订阅各 LP 盘口：官方实时入口的协议、URL、认证方式、订阅报文格式是什么？是否所有 region 同一路径模式？ | 已有结论 | **协议：** WebSocket。**URL 模式：** `wss://<distributor>/quotes`（`<distributor>` 按 region 不同，见 QH-08/11）。**认证：** 每个请求 Header `Authorization: ApiKey <key>`。**订阅：** JSON，例如 `{"op":"subscribe","instruments":[{"source":"Binance","symbol":"1INCHUSDT","depth":10}]}`。`source`+`symbol` 必须与 catalog 完全一致（大小写敏感）；`depth` 为盘口档位数（文档示例为 10）。Live 与 History 使用同一套 ApiKey 口径（跨区是否共用见 QH-12）。 | Quote Hub 开发 |
| QH-02 | Catalog | 如何获知某 region 下有哪些 LP（source）、哪些 symbol、以及可订 depth？catalog 是否为订阅前的唯一权威清单？ | 已有结论 | **接口：** `GET https://<distributor>/catalog`（host 与该区实时/历史相同）。返回该区可订的 source / symbol / depth 等信息。订阅与 history 请求中的 `source`、`symbol` **必须与 catalog 字符串完全一致（大小写敏感）**，例如 `OneZero_DMA`、`BinanceFutureUSDM` 不可随意改写。catalog 会随现网增减；我方已有一次 Console 解析快照，但权威仍以现网 `/catalog` 为准。 | Quote Hub 开发 |
| QH-03 | 历史拉取 | 如何按日回补某 LP 的全品种或多品种盘口？返回格式、认证、重定向行为、客户端注意点？ | 已有结论 | **粒度：** 一个 `source` × 一个 UTC 日 × 一个文件。**URL：** `GET https://<host>/history/{source}/{date}`；`date` 为 `yyyy-MM-dd` 或 `today`。**format：** `parquet`（默认）或 `csv.gz`。**symbols：** 可选查询参数；省略则该 source 全日全品种。**认证：** 同 live，`Authorization: ApiKey <key>`。**行为：** 常返回 **HTTP 303** → 区域 S3 **预签名 URL**（文档称约 1 小时有效）；客户端必须 **follow redirect**；**不要**把 ApiKey 再带到 S3 请求。curl 需 `-L`。体量上繁忙源单日可达数 GB 级（文档口径）。 | Quote Hub 开发 |
| QH-04 | 历史缺口 | 如何判断某日某 source 历史是否完整？接口语义是什么？ | 已有结论 | **接口：** `GET /history/gaps?date=...`（该 region 下）。**语义（文档）：** 返回缺口列表；**空数组 = 当日无缺口**；若该日全日不在库则 **404**。Scanner「报价完整性 / 可用性」回测依赖此接口或仓侧等价物化。具体 gap 对象字段以现网响应为准（需抽样验证）。 | Quote Hub 开发 |
| QH-05 | 日封存 | 「完整交易日」历史文件何时稳定可拉？未封存的 `today` 与正式完整日有何差别？ | 已有结论 | 文档口径：完整日一般在 **次日 01:00 UTC** 起可整日取。`date=today` 表示当日未封存文件，**可能较慢且不保证最终完整性**。因此：回测/对账用「已封存日」；当日近实时应以 **WebSocket** 为主，而不是依赖 `today` history（是否可作辅助见 QH-25）。 | Quote Hub 开发 |
| QH-06 | 数据边界 | Hub 到底提供哪些市场数据域？能否支撑成交、拒单、Last、Funding、Mark、Index？ | 已有结论 | 文档明确主体为 **order book（盘口）**。未见：trade tape / last print、拒单流、Last Look 回报、订单 ack/fill、Funding 费率频道、内部 Mark/Index。因此 LP Scanner 中 **成交率、拒单率、滑点对称、订单 RTT** 无法仅靠 Hub；须另接执行/FIX（QH-21）。盘口可支撑：有效价差（报价侧）、深度、交叉盘/冻结/空洞类完整性、行情路径延迟（`received−quote` 等）。 | Quote Hub 开发 |
| QH-07 | History 字段 | 历史 parquet/csv 里有哪些列？价格数量如何还原？档位顺序约定？ | 已有结论 | **已文档化列：** `source`, `symbol`, `quote_time`, `send_time`, `received_time`（UTC **纳秒**时间戳：源侧报价 / 源发出 / Hub 收到）, `correlation_id`（与 Snapshot 关联）, `price_exponent`, `size_exponent`, `bid_prices`, `bid_sizes`, `ask_prices`, `ask_sizes`（各档 **mantissa**，**最优档在前**）。**还原：** `price = mantissa * 10^price_exponent`（size 同理）。**未在 History 字段表出现、但 Scanner 想要的：** `sequence`, `msg_type`, `is_snapshot` 等 → 见 QH-16~18。 | Quote Hub 开发 |
| QH-08 | Region 模型 | Region 取值有哪些？跨区调用要注意什么？ | 已有结论 | Console 四区：`London`、`Hong Kong`、`tokyo`、`New York`（`tokyo` 小写以 Console 为准）。**每区独立 distributor / history host**；历史与实时共用该区 host。跨区必须换 host，**不能**把四区行情糊成无 region 的一条序列。LP 在各区覆盖不同（见 QH-09）。 | Quote Hub 开发 |
| QH-09 | 覆盖快照 | 当前四区大约有多少 LP / instrument？主要 LP 名称？ | 已有结论 | 基于用户粘贴的 Console 表解析（会过期，以 `/catalog` 为准）：**London** ≈34 LP / 2995 instruments（含 Binance 系、Bybit、CMC、OneZero、ISPrime*、Finalto、StarPrime*、LMAX、Bloomberg、GateIO、Hyperliquid、Velocity 等）；**Hong Kong** ≈17 / 553；**tokyo** ≈23 / 1070；**New York** ≈30 / 3642（含 Activ、OneZero_DMA、DxFeed、LSEG、MassiveCurrencies 等）。同名 LP 跨区品种集合不同。完整 CSV/MD 我方已存档。 | Quote Hub 开发 |
| QH-10 | 与 Scanner 对齐 | 八项 LP Scanner 核心指标里，哪些能直接/间接用 Hub book，哪些不能？ | 已有结论 | **可支撑：** ①有效价差/成本中的**报价价差**部分；②目标单量处深度（多档 bid/ask）；③报价完整性（连续 book + gaps）；④延迟中的**行情路径**（`quote/send/received`）；⑤可用性的**断流/缺口观测**。**不能支撑：** 成交率、拒单率+原因、滑点对称、订单 RTT、佣金/加点/融资 all-in（需执行与费用规则）。**自研可算：** mid/spread/深度/交叉盘/陈旧度等衍生。 | Quote Hub 开发 |

### 1.2 待问（Quote Hub 开发）

| ID | 主题 | 问题陈述 | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| QH-11 | Host 清单 | 请提供 **生产**（及若有 UAT）四区正式 `distributor` / history **完整 base URL**（含方案与端口约定），以及 host 变更时的通知渠道（邮件/工单/状态页）与提前量。没有准确 host，自研与 Security 无法配置出网与联调。 | 待问 | **已知：** URL 形态为 `wss://<distributor>/quotes` 与 `https://<host>/history/...`，文档用占位符，未给出四区真实主机名。Console → Developers 可按区查看，但我方环境尚未拿到可写入配置的正式清单。**期望答复：** 四行表（region → live WSS base、history HTTPS base）+ 变更 SLA。 | Quote Hub 开发 |
| QH-12 | API Key 模型 | 请说明 ApiKey：**是否四区共用一把**；生产 / UAT / 只读分析是否分 key；申请、权限绑定（按 LP？按 region？）、轮换周期与泄露应急流程。自研需要可审计的只读生产 key 做 Scanner 回测与监控。 | 待问 | **已知：** 文档写 history 与 live 使用 **same API key**；未写「全球一把 vs 每区一把」。Key 需 Hytech/运维发放。**期望答复：** Key 拓扑图 + 申请工单模板 + 轮换政策。 | Quote Hub 开发 |
| QH-13 | 权限粒度 | 服务账号默认能干什么？能否：① 读全 catalog；② 订阅任意 catalog 内 instrument；③ 批量拉取任意 source 的全日 history；④ 是否必须按 LP/symbol 白名单开通？白名单变更 SLA 多少？ | 待问 | **已知：** 文档描述能力上支持按 source/date 拉全日、可 `symbols=` 过滤；**未写**账号级 ACL。**期望答复：** 权限模型说明；若需白名单，给出开通流程与我方「全在交易 × 全 Hub LP」如何一次性申请。 | Quote Hub 开发 |
| QH-14 | 时间戳完备性 | 请给出各主要 LP 的字段缺失矩阵：`quote_time` / `send_time` / `received_time` 是否始终非空？精度是否恒为 UTC 纳秒？有无 LP 只用毫秒或缺少 `send_time`？这直接影响行情路径延迟与陈旧度计算是否可比。 | 待问 | **已知：** History 文档称三列为 UTC 纳秒。**未知：** 是否所有 source 都填 `send_time`；加密所 vs 机构 LP 是否一致。**期望答复：** LP×字段 有/无/空值比例表，或「全部始终具备」的书面保证。 | Quote Hub 开发 |
| QH-15 | Live↔History 同构 | Live WebSocket 推送的 book 是否与 History parquet **同一套字段与 mantissa 语义**？若有差异（字段名、已还原小数、仅增量等），请提供对照表。否则 Scanner 实时与回测会对不齐。 | 待问 | **已知：** History 字段字典完整；Live 订阅方式已知；**Distributor protocol 完整帧格式未在已读截图中展开**。**期望答复：** 同构声明或差异清单 + 样例帧。 | Quote Hub 开发 |
| QH-16 | sequence | Live / History 是否提供 **消息序号或单调 sequence**？若无，官方建议用什么做丢包/乱序检测（仅靠时间戳？correlation_id？）？Scanner「报价完整性」强依赖可检测空洞。 | 待问 | **已知：** History 已列字段中 **无** `sequence`。**期望答复：** 有/无；若有，字段名、是否按 (source,symbol) 维度连续、重置规则。 | Quote Hub 开发 |
| QH-17 | 会话事件 | Live 是否推送或可查询：**连接建立、断开、源静默、订阅失败、恢复** 等事件？是否有 `msg_type` 或等价枚举？用于可用性与故障切换观测。 | 待问 | **已知：** 订阅 op 示例仅见 `subscribe`；会话/错误事件未文档化于已读材料。**期望答复：** 事件列表 + 样例；或明确「仅靠断流超时自判」。 | Quote Hub 开发 |
| QH-18 | Snapshot 语义 | 如何区分 **全量快照 vs 增量更新**？断线重连后是否 **保证先发 snapshot 再增量**？客户端应如何复位本地 book？ | 待问 | **已知：** 有 `correlation_id`「与 Snapshot 关联」的描述，但无 `is_snapshot` 列、无重连状态机文档。**期望答复：** 状态机说明 + 字段/消息类型定义。 | Quote Hub 开发 |
| QH-19 | depth 语义 | 订阅参数 `depth=N` 是 **最大档位数（尽力而为）** 还是 **服务承诺档位数**？当 LP 实际只有更少档时：数组变短、补 0、还是不下发？catalog 上的 depth 与订阅 depth 不一致时以谁为准？ | 待问 | **已知：** 文档示例 `depth: 10`；catalog 含 depth 信息。**未知：** 是否 SLA 保证满档。深度指标需要明确语义才能避免误报。**期望答复：** 语义说明 + 2～3 个 LP 的实际样例。 | Quote Hub 开发 |
| QH-20 | 轻量通道 | 若业务只需 Bid1/Ask1/mid，是否有比 depth book 更轻的 API/频道以降低带宽与费用？还是必须订 book？ | 待问 | **已知：** 公开路径为 catalog + depth 订阅 + history book 文件；未见单独 BBO 频道。**期望答复：** 有/无；若无，确认必须订 book。 | Quote Hub 开发 |
| QH-21 | 非 book 数据边界（书面） | 请 **书面确认**：Hub 是否永久不提供 trade/last、拒单、Last Look、订单回报？若是，执行类数据应对接公司哪条产品线 / 哪个系统 / 哪份文档（FIX、OMS、TCA）？便于 Scanner 二期与 DPI 分期。 | 待问 | **已知（文档口径）：** 仅 order book；无 trade/拒单。**仍需：** 正式确认 + 转介对接人，避免会上口头理解不一致。 | Quote Hub 开发（转介执行数据 Owner） |
| QH-22 | Protocol 文档 | History 文档提到 Distributor protocol 为后续章节。请提供 **完整 protocol**：心跳/pong、unsubscribe、错误码、背压、最大订阅数、二进制或 JSON 帧、重连建议。无此无法做生产级监控。 | 待问 | **已知：** 有 subscribe 示例与 ApiKey；完整 protocol **未在已读材料中**。**期望答复：** 文档链接或 PDF + 版本号。 | Quote Hub 开发 |
| QH-23 | 限流与配额 | 请给出：**单连接 / 单 key** 最大订阅 instrument 数；History 并发下载上限；触发 429 的条件；官方 backoff/重试建议；是否按 region 分别限流。全历史回灌与多 LP 实时监控都依赖此。 | 待问 | **已知：** History「同时写/下过多文件」会 429；具体数字与 Live 上限未写。**期望答复：** 配额表 + 推荐回灌并发（如 N 日并行）。 | Quote Hub 开发 |
| QH-24 | 保留策略 | 各 region×source 的 **最早可查历史日期**？保留多久？删数或缩容是否提前通知需求方？Scanner 要求「有存即须可查」，需与 Hub 实际保留对齐后再要求 DPI。 | 待问 | **已知：** 支持按日 history；**无**公开「最早日期」矩阵。**期望答复：** 按 LP 或按区的 earliest date 表 + 保留政策。 | Quote Hub 开发 |
| QH-25 | 非整日 / today | 是否支持 **按时间窗**（起止时间戳）拉 history，而非仅整日文件？`date=today` 未封存文件的延迟、完整性定义是什么？官方是否允许用其做近实时分析，还是明确禁止、只准用 WS？ | 待问 | **已知：** 主路径为整日文件；`today` 可用但「可能较慢」；近实时正式路径应为 WS。**期望答复：** 时间窗 API 有/无；`today` 的 SLA 与使用建议书面化。 | Quote Hub 开发 |
| QH-26 | Symbol 映射 | 公司内部可交易 symbol（含后缀/服务器差异）与 Hub `(region, source, symbol)` 是否存在 **官方映射表**？一对多如何表示？维护责任人与更新频率？无官方表则 Scanner 与 DPI 只能靠自研启发式，验收会扯皮。 | 待问 | **已知：** 自研已做 Console 解析与部分「无报价源」救援匹配，**明确非权威**。**期望答复：** 官方映射或指定产品中心/交易目录 Owner 共建。 | Quote Hub 开发 + 产品/交易目录 |
| QH-27 | 覆盖率运营 | 是否有定期「公司在交易清单 vs Hub 覆盖」报表或对接流程？新产品上架时如何确保进入某区 catalog？ | 待问 | **已知：** 我方有四区覆盖分析与 still-missing 列表，可作对照底稿。**期望答复：** 运营流程或接口人；是否接受我方清单作 gap 输入。 | Quote Hub 开发 |
| QH-28 | 与 DPI 关系 | Hub 数据是否 **已经或计划** 同步进公司 Databricks / DPI？若有：表名、字段、延迟、是否含全历史、对接人是谁？这决定自研优先直连 Hub 还是只消费仓表。 | 待问 | **已知：** 业务侧正向 DPI 提「一张 Scanner 底表」需求；**未知** Hub 是否已有现成管道。**期望答复：** 是/否 + 若是则一页现状说明（抄送 DPI）。 | Quote Hub 开发（知会 DPI） |
| QH-29 | 事故通知 | 某 LP 断流、某区 host 切换、catalog 大改时，对外通知渠道是什么？是否有状态页？提前量多少？ | 待问 | **已知：** 无公开状态页信息于已读文档。**期望答复：** 通知订阅方式 + 严重级别定义。 | Quote Hub 开发 |
| QH-30 | S3 出网清单 | History 303 后的预签名 URL 落在哪些 **S3 域名 / 桶 / 区域**？请给 Security 可写入 egress allowlist 的固定列表（或通配规则）。预签名有效期是否恒约 1h？ | 待问 | **已知：** 须 follow 303 到「区域 S3」；约 1h；客户端不带 ApiKey。**未知：** 具体 endpoint。**期望答复：** 域名/桶表（交 System Security 做 SEC-06）。 | Quote Hub 开发 → System Security |

---

## 2. 数据团队（DPI）

### 2.1 已有结论（提需方已定口径）

| ID | 主题 | 问题陈述 | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| DPI-01 | 交付物形态 | 为支撑 LP Scanner，DPI 需要交付什么形态的数据产品？ | 已有结论 | 对外 **仅一张统一表或视图**（建议名 `vw_lp_scanner_raw`；最终命名以 DPI 为准）。物理层可拆分，但对自研只暴露这一入口。内容：公司在交易商品 × Quote Hub 全 LP×region 的 **tick/盘口原始字段**，以及可对齐的执行原始字段（若有）。**全历史与实时/近实时均须**，同表同字段。指标计算与评分 **不在** DPI 范围。详见 `docs/dpi-databricks-lp-tick-data-request.md`。 | 提需方（报价自研）→ DPI |
| DPI-02 | 覆盖范围 | 表内行应覆盖哪些商品与 LP？ | 已有结论 | **商品：** 公司全部正在交易/正在报价品种（外汇、贵金属、指数、股票 CFD、加密、原油等）；下架可标 `list_status`，历史行仍保留。**LP：** Quote Hub Catalog 全部 source。**Region：** 四区全覆盖，不得合并无 region。权威 catalog 以 Hub 现网为准。 | 提需方 → DPI |
| DPI-03 | 评分归属 | DPI 是否需要计算并落地 LP Scanner 八项最终分数？ | 已有结论 | **不需要。** 八项指标的计算逻辑、权重、展示在自研 LP Scanner；DPI 只提供原始字段。避免数仓与产品双口径。 | 提需方 → DPI |
| DPI-04 | 与 Hub WS 关系 | Databricks 是否要替代 Quote Hub 毫秒级 WebSocket？ | 已有结论 | **不替代。** 自研仍可能直连 Hub 做超低延迟监控。但 **Databricks 仍必须提供实时/近实时增量**，作为分析仓、跨系统对齐、以及不直连 Hub 的应用入口。「有历史即可、实时以后再说」不可接受。 | 提需方 → DPI |
| DPI-05 | 自研可产边界 | 哪些字段/能力自研已能做，不强制 DPI 重复建设？ | 已有结论 | 自 book 可算：`bid1/ask1/mid`、`spread_*`、深度扫档、交叉盘、陈旧度、`received−quote` 行情路径延迟。另：Scanner 编辑型评分与标签；机房探针 RTT；Yahoo/公开所对照价（若入库须标 `data_origin=self_public`）。这些 **不挡** book 大表交付。 | 提需方 → DPI |

### 2.2 待问（DPI）

| ID | 主题 | 问题陈述 | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| DPI-06 | 落表方案 | 是否接受「对外一张视图」？若物理拆分，ER 与统一视图名、主键、分区（建议 region + UTC 日）如何设计？历史分区与当日增量如何让消费方无缝查询？ | 待问 | **已知需求：** 一张逻辑大表；主键建议 `region+lp_source+symbol+quote_time+sequence`（或等价）。**期望答复：** 方案一页纸 + 视图 DDL 草案。 | DPI |
| DPI-07 | 盘口字段映射 | 能否按 Hub History 字典落地多档 `bid/ask`、三时间戳、exponent、correlation 等？列名规范化规则？mantissa 还原在仓内做还是留给消费方？ | 待问 | **已知：** Hub 字段字典见 QH-07；需求表已列目标列。**期望答复：** 源→目标字段映射表；确认 **多档** 保留（不得只落 mid）。 | DPI（依赖 Hub 源） |
| DPI-08 | 执行字段 | 公司是否已有订单/成交/拒单仓可与行情对齐？若有，能否 left join 进同一视图（容差如 ±N ms）？若无，请书面确认「一期仅盘口列，执行列空」，并给出二期依赖系统。 | 待问 | **已知：** Quote Hub **无**执行流（QH-06/21）。Scanner 成交率/拒单/滑点需要执行字段。**期望答复：** 有仓则字段清单；无仓则书面范围确认。 | DPI + 执行/FIX 数据 Owner |
| DPI-09 | 全历史承诺 | 能否承诺「数仓有存即须可查」、不做仅近 7/30 天截断？请提供按 LP/region 的最早可查日期，以及删数提前通知机制。 | 待问 | **已知提需口径：** 全历史硬性要求；须与 Hub 实际保留（QH-24）对齐。**期望答复：** earliest date 矩阵 + 保留政策。 | DPI |
| DPI-10 | 实时 SLA | 近实时如何写入（流式 / 微批）？请书面承诺延迟：日级为底线，分钟级为佳，秒级为优（p95）。与「历史完整性 SLA」（如 T+0 日终后 N 小时可查完整日）分开写清。 | 待问 | **已知提需：** 两条时效并列硬性；可用 `ingest_time` 作 watermark。**期望答复：** 两套 SLA 数字 + 监控口径。 | DPI |
| DPI-11 | 调取通道 | 自研应用推荐用 SQL Warehouse、JDBC、REST 还是别的？只读服务账号 / Token / SP 的申请步骤、权限范围、过期与轮换？ | 待问 | **已知：** 需要文档化拉取方式；Security 要审出网（SEC-16）。**期望答复：** 推荐路径 + 账号申请 runbook。 | DPI |
| DPI-12 | 样例 SQL | 请提供可运行样例：① 拉某 UTC 日全量；② 自某 `ingest_time` 增量；③ 按 `company_symbol` / `lp_source` / `region` 过滤。并注明 catalog.schema.table/view **全名**。 | 待问 | **已知验收：** 自研账号须跑通全历史回灌一次 + 实时增量一次。**期望答复：** 三份 SQL + 表全名。 | DPI |
| DPI-13 | 配额费用 | 扫描全历史与高频增量的速率限制、并发、Warehouse 规格建议、费用归属与告警阈值值？ | 待问 | **已知：** Hub 侧单日可达 GB 级；仓侧费用需 DPI 评估。**期望答复：** 限流与费用说明一页。 | DPI |
| DPI-14 | 缺口落仓 | 是否把 Hub `/history/gaps`（或等价检测）物化进表（如 `gap_flag`/`gap_reason`）或附属结构，以便完整性验收？ | 待问 | **已知：** Hub 有 gaps API；需求表含 gap 列建议。**期望答复：** 落仓方式与更新频率。 | DPI |
| DPI-15 | 品种映射权威 | `company_symbol` 以谁为权威：产品中心、MT 目录、还是 DPI 自建维表？更新频率？与 QH-26 如何衔接？ | 待问 | **已知：** 自研有部分映射，不能替代官方。**期望答复：** 权威源指定 + 进视图的 join 键。 | DPI + 产品目录 Owner |
| DPI-16 | 对账交付 | 上线前能否提供与 Quote Hub catalog/某日 history 的对账样例（行数、日覆盖、抽样字段比对）？ | 待问 | **已知验收：** ≥3 region × ≥5 LP × ≥20 品种抽样对齐。**期望答复：** 一份样例报告模板 + 首次实跑。 | DPI |
| DPI-17 | 架构建议 | 若 QH-28 显示 Hub 已进仓：是否复用现表扩列，还是新建 Scanner 视图？字段变更通知 SLA？自研应「直连 Hub + 仓」双跑还是「仅仓」？ | 待问 | **已知：** 提需方要仓作为跨团队权威；Hub WS 可选直连。**期望答复：** 架构建议（抄送 Quote Hub、Security）。 | DPI（协同 Quote Hub） |
| DPI-18 | 分期 | 是否接受：一期交付 book 全历史+近实时+映射+缺口+账号；二期并入执行列？提需方要求历史与实时 book **同批**，不可「先历史后实时」。 | 待问 | **已知提需分期：** 见需求文档 §3.8 / JIRA。**期望答复：** 接受/调整后的里程碑。 | DPI |

---

## 3. System Security / 云端运维

### 3.1 已有结论（应用侧已落地，运维按此部署）

| ID | 主题 | 问题陈述 | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | 运行时形态 | 报价自研应用在 Hytech EKS 上应以什么进程/镜像运行？健康检查与端口约定？ | 已有结论 | **已完成应用改造：** Node 22 长驻进程 + 根目录 `Dockerfile`；`npm run start` 托管 `dist/` 与 `/api/*`；监听环境变量 `PORT`（默认 3000）；`GET /healthz`；耐久 JSON 状态写入 **S3**（`STATE_S3_BUCKET`，生产必填），**不再**依赖 Vercel Blob / Vercel Cron。健康上报 runtime 为 `node` 而非 `vercel`。镜像构建：`docker build -t price-alarm-monitoring .`。 | 应用侧已完成；**部署执行**归云端运维 |
| SEC-02 | Cron 鉴权 | EKS 上定时任务如何鉴权，避免与 Vercel 混用？ | 已有结论 | Cron 调用须带 `Authorization: Bearer $CRON_SECRET`。EKS 路径 **忽略** Vercel cron 特有 header。`DESK_GATEWAY_TOKEN` 用于 desk 网关类调用。相关实现已在应用仓库。 | 云端运维（注入 Secret + 配调度） |
| SEC-03 | Lark 安全基线 | 生产 Lark 机器人要哪些密钥？Encrypt Key 开还是关？ | 已有结论 | 生产启动校验必填：`LARK_APP_ID`、`LARK_APP_SECRET`、`LARK_VERIFICATION_TOKEN`。**Lark 控制台 Encrypt Key 必须保持 OFF**——应用未实现密文解密，开启会导致 webhook 失败。Verification Token 校验已做。 | 云端运维 + Lark 配置 Owner |
| SEC-04 | 群 ID | 告警/日报群 ID 是否仍硬编码在代码里？ | 已有结论 | **已去除**硬编码 `oc_*`。一律通过 env：`LARK_*_CHAT_ID`（market/daily/weekly/nudge/alert 等）；未配置则告警/跳过并打日志，无静默回退到旧 ID。 | 运维负责在各环境注入正确群 ID |
| SEC-05 | 出网依赖清单 | 应用出网会打到哪些类别的外部系统？（具体域名待 Hub 补充） | 已有结论（类别已知） | **类别：** ① Quote Hub：WSS distributor + HTTPS history + **303 后区域 S3**；② 公司 Quote API（可能私网，见 SEC-13）；③ Lark Open API；④ 可选多 LLM 供应商；⑤ `QUOTE_OPS_BASE` 外部知识库（明确不在本次 EKS 迁入范围）。**具体 Hub host/S3 域名 = QH-11/30 待问结果。** | System Security（编 allowlist） |

### 3.2 待问（System Security / 云端运维）

| ID | 主题 | 问题陈述 | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| SEC-06 | Egress | 拿到 QH-11/30 的 host 与 S3 列表后，请在 EKS/网络层配置 **egress allowlist**（WSS + HTTPS + S3），并确认代理是否支持 WebSocket 升级与 303 follow。若需显式 NAT/代理例外，请一并列出。 | 待问 | **已知：** 必须放行 Hub WSS/HTTPS 与 history S3；否则 live/history 均失败。**阻塞：** 精确域名待 Hub。**期望答复：** 已放行清单截图或规则 ID。 | System Security |
| SEC-07 | 密钥托管 | Quote Hub ApiKey、Databricks 只读 Token/SP、既有 Lark/Cron 等，在 EKS 上统一用什么注入（K8s Secret、外部密钥机、IRSA）？禁止进镜像/Git 的检查谁做？轮换 runbook？ | 待问 | **已知：** 应用只读 env；树内密钥已清理。**期望答复：** 标准密钥方案 + 轮换周期 + 责任人。 | System Security |
| SEC-08 | 历史泄露轮换 | 针对曾出现在仓库历史中的 App Secret / desk/gateway token：请确认 **是否已在 Lark/网关控制台完成轮换**，并给出完成日期或工单号。仅清代码不够。 | 待问 | **已知：** 应用侧已清树并改 env；**轮换不能由应用代码完成**。**期望答复：** 已轮换证明或排期。 | System Security / Lark Owner |
| SEC-09 | Web UI 防护 | 生产 Web 控制台采用：**网关 SSO**、**IP 白名单**、还是暂留 **demo login**？未拍板前应用仍带 demo 用户表，**不能**视为互联网安全。请明确方案与上线门禁。 | 待问 | **已知：** demo 登录非生产认证；EKS 迁移材料将其列为待决策项。**期望答复：** 选型 + 上线前是否阻塞公网暴露。 | System Security + 产品 |
| SEC-10 | URL 与 Webhook | 若走公司网关：公网 `PUBLIC_BASE_URL`、集群内 `INTERNAL_BASE_URL`、Lark 事件订阅 URL、以及网关对 webhook 的 IP/签名要求如何配置？与现有 `DESK_GATEWAY_TOKEN` 如何配合？ | 待问 | **已知：** 应用已支持上述 env；Lark 需 Verification Token。**期望答复：** 目标 URL 表 + 网关配置步骤。 | System Security |
| SEC-11 | 状态桶策略 | `STATE_S3_BUCKET` 的加密（SSE-S3/KMS）、桶策略、应用 IAM 最小权限、跨环境隔离、备份与保留、是否禁止公有 ACL？ | 待问 | **已知：** 生产代码路径 **要求** 配置该桶；替代 Vercel Blob。**期望答复：** 桶 Terraform/策略摘要。 | System Security |
| SEC-12 | Blob 历史数据 | Vercel Blob 中的历史耐久数据（告警/会话等）：EKS 上线采用 **冷启动清空** 还是 **一次性迁移脚本**？请产品+安全联合 go/no-go（影响是否丢 PA 历史、是否重复日报等）。 | 待问 | **已知：** 存储**代码**已迁 S3；**数据**迁移脚本未做，需业务决策。**期望答复：** go/no-go + 若迁移则窗口与校验。 | System Security + 产品 |
| SEC-13 | 私网 Quote API | 公司 Quote API 若在私网：是否开启 `PRICE_ALARM_ALLOW_PRIVATE_URL=1`？DNS/Service 名、证书、是否经 mesh？与 Hub 出网是否同一套策略？ | 待问 | **已知：** 应用已支持该开关用于私网/LAN URL。**期望答复：** 目标连接串与网络路径。 | System Security |
| SEC-14 | 副本与去重 | 当前 EKS 是否按 **单副本** 部署？若日后多副本，应用内 `/tmp` 去重不足，是否要上共享锁、队列或 leader election？HA 时间表？ | 待问 | **已知：** 迁移材料假设单副本；多副本未做分布式去重。**期望答复：** 副本策略书面确认。 | System Security |
| SEC-15 | 镜像供应链 | 镜像推到哪个仓库？漏洞扫描门禁？base image（Node 22）谁负责升级？签名/准入？ | 待问 | **已知：** 应用提供 Dockerfile 与 GitLab 导出包。**期望答复：** 流水线 Owner + 扫描策略。 | System Security |
| SEC-16 | Databricks 出网 | 自研 Pod 访问 DPI（JDBC/SQL Warehouse/API）的网络路径、证书、认证方式（PAT/SP/OIDC）安全基线？是否经专用 endpoint？ | 待问 | **已知：** 依赖 DPI-11 选型；Hub 与 Databricks 可能是两套出网。**期望答复：** 与 DPI 联签的接入基线。 | System Security（协同 DPI） |
| SEC-17 | 审计告警 | 谁承接：Hub/DPI 拉数失败、密钥滥用、异常出网、S3 访问拒绝等的日志与告警？接到哪个值班渠道？ | 待问 | **已知：** 应用有自身日志；平台侧审计未定义。**期望答复：** 值班与告警路由。 | System Security |
| SEC-18 | LLM 密钥范围 | staging/prod 保留哪些 LLM 供应商密钥？裁剪前需确认 desk 实际用量，避免误删导致对话失败。 | 待问 | **已知：** 应用支持多 LLM；迁移材料列为待决策。**期望答复：** 环境×供应商矩阵。 | System Security + 产品 |
| SEC-19 | 调度任务去留 | `cron-tick`（fan-out/watchdog）与 `weekly-demo` 在 EKS 上保留、替换为独立 CronJob、还是删除？ | 待问 | **已知：** 非 Must 删除项；`cron-tick` 仍可能被依赖。**期望答复：** 调度拓扑最终态。 | 云端运维 + 产品 |

---

## 4. 跨团队依赖（建议议程顺序）

```text
① Quote Hub 开发（QH-11～30）
      → host、key、字段缺失矩阵、protocol、S3 域名、是否已进 DPI
② System Security（SEC-06～17，吃下①的域名）
      → egress、Secret、Web 防护、S3 桶、Databricks 出网
③ DPI（DPI-06～18）
      → 一张表方案、全历史+实时 SLA、只读账号与 SQL
      → 若 QH-28 已进仓，优先复用/扩视图，避免重复建设
```

---

## 5. 会后材料清单（按责任人）

| 责任人 | 请提供 |
| --- | --- |
| Quote Hub 开发 | 四区 host 表；key 申请与拓扑；字段/LP 缺失矩阵；Distributor protocol；限流配额；S3 域名列表；映射对接人；是否已同步 DPI 的一页说明；非 book 数据边界书面确认 |
| DPI | 视图/表全名与 ER；字段映射；只读账号 runbook；全日+增量 SQL；两套 SLA；gap 落仓说明；执行数据有无之书面确认；对账样例；分期里程碑 |
| System Security | egress 规则；密钥方案与轮换证明；Web 防护选型；`STATE_S3_BUCKET` IAM/加密；Blob→S3 go/no-go；Databricks 出网基线；副本与镜像策略；审计值班 |

---

**关联文档：**  
- `docs/dpi-databricks-lp-tick-data-request.md` — DPI 需求模板  
- `docs/dpi-lp-scanner-jira-description.md` — JIRA 描述  
- `docs/quote-hub-team-discussion-questions.md` — Hub 单方问题底稿  
