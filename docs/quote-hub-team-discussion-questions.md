# Quote Hub 负责团队讨论问题清单（LP Scanner / 数据接入）

**背景：** 自研侧已阅读 Console Developers 页与 History 开发文档；计划用 Quote Hub 盘口（实时 WS + `/history`）支撑 LP Scanner 原始数据，并评估是否经 DPI Databricks 统一落库。  
**目的：** 会上逐项确认能力边界、字段是否支持、接入与运维细节。  
**日期：** 2026-12-18（SGT）

文档已确认（我方理解，请核对是否正确）：

| 项 | 我方理解 |
| --- | --- |
| 实时 | `wss://<distributor>/quotes`，Header `Authorization: ApiKey <key>`；订阅 `source`+`symbol`+`depth` |
| 目录 | `GET /catalog` |
| 历史 | `GET /history/{source}/{date}` → 常 303 至区域 S3 预签名；parquet / csv.gz |
| 缺口 | `GET /history/gaps?date=...` |
| History 字段 | `source`, `symbol`, `quote_time`, `send_time`, `received_time`, `correlation_id`, `price_exponent`, `size_exponent`, `bid_prices/sizes`, `ask_prices/sizes` |
| 数据主体 | **order book（盘口）**；未见 trade tape / 拒单 / Last Look |

---

## A. 接入与权限

1. 四区（London / Hong Kong / tokyo / New York）各自的 **distributor / history host** 正式清单能否提供？是否会变更，变更如何通知？
2. API Key 是 **全球一把** 还是 **每区一把**？生产 / UAT / 只读分析是否分 key？申请与轮换流程是什么？
3. 我方服务账号是否允许：① 全 catalog 订阅；② 批量拉全 source 历史；③ 仅部分 LP/品种白名单？权限粒度如何配置？
4. History 的 S3 预签名域名 / 区域桶是否有固定列表？公司出口防火墙需放行哪些网段或域名？
5. 是否已有（或计划有）**Databricks / DPI 侧同步管道**？若有，对外表名、延迟、覆盖范围是什么？我方应直连 Hub 还是只消费仓表？

---

## B. 字段支持确认（请逐项答：有 / 无 / 部分 / 计划中）

### B1. History parquet（文档已列）— 请确认生产是否始终输出

| # | 字段 | 问题 |
| --- | --- | --- |
| 1 | `quote_time` / `send_time` / `received_time` | 是否 **所有 LP** 都有？有无 LP 缺 `send_time`？时区是否恒为 UTC 纳秒？ |
| 2 | `price_exponent` / `size_exponent` + mantissa 数组 | 还原公式 `mantissa * 10^exponent` 是否对所有 source 成立？有无已还原成小数的变体？ |
| 3 | `bid_prices/sizes` · `ask_prices/sizes` | 数组顺序是否恒为 **最优档在前**？空档如何表示（省略 vs 0）？ |
| 4 | `correlation_id` | 与 live Snapshot 如何关联？是否可用于去重 / 对齐增量？ |
| 5 | `source` / `symbol` | 与 `/catalog`、subscribe 是否 **大小写敏感完全一致**？历史改名如何处理？ |

### B2. 文档未写明、LP Scanner 需要 — 请确认是否支持或可规划

| # | 字段 / 能力 | 用途 | 请确认 |
| --- | --- | --- | --- |
| 6 | `sequence` / 消息序号 | 缺口检测、乱序、丢包 | History / Live 是否有？ |
| 7 | `msg_type` / 会话事件（连上、断开、snapshot、增量） | 可用性、故障切换 | Live 协议是否暴露？ |
| 8 | `is_snapshot` 或等价 | 区分全量快照 vs 增量 | 有无？ |
| 9 | 实际档位数 vs 订阅 `depth` | 深度指标 | catalog 的 depth 是上限还是保证？某 LP 常少于订阅 depth 时如何表现？ |
| 10 | top-of-book / mid 专用通道 | 若只要一档是否有更轻量 API | 有无？还是必须订 depth book？ |
| 11 | trade / last / print | 成交率、Last 类指标 | **确认：是否永不提供？** |
| 12 | 拒单 / Last Look / 执行回报 | 拒单率、滑点 | **确认：Hub 范围外？应找哪一系统？** |
| 13 | 源侧心跳 / 静默超时元数据 | 可用性 | 除 gaps 外是否有实时健康 API？ |
| 14 | Funding / Mark / Index | Scanner 外监控 | Hub 是否提供任一？ |

### B3. Live WebSocket 与 History 一致性

15. Live 推送的 book 字段是否与 History parquet **同构**（含 exponent / mantissa）？差异清单能否提供？  
16. Distributor protocol 完整文档（心跳、unsubscribe、错误码、重连、背压、最大订阅数）何时可分享？  
17. Live 是否支持按 `symbols` 批量订阅上限？单连接 / 单 key 订阅上限是多少？  
18. 断线重连后是否保证先发 snapshot 再增量？客户端如何检测漏序？

---

## C. Catalog、覆盖与映射

19. `/catalog` 是否为 **唯一权威** LP×symbol 清单？更新频率？是否有变更推送或版本号？  
20. 同一 LP 在多 region 的 `source` 名是否保证一致（如 `OneZero` vs `OneZero_DMA`）？命名规范文档有无？  
21. 公司内部交易品种 ↔ Hub `(region, source, symbol)` 是否已有官方映射表？维护方是谁？一对多如何处理？  
22. 我方「全部正在交易商品」中，已知大量品种可能不在某区 Hub——是否有 **覆盖率报表** 或对接产品中心的流程？  
23. 加密所（Binance/OKX 等）与机构 LP（OneZero/ISPrime/Finalto 等）在 depth、更新频率、交易时段上是否有书面差异说明？

---

## D. 历史完整性、保留与性能

24. History **最早可回溯到哪一天**（按 region / source）？保留策略与删数通知机制？  
25. 「次日 01:00 UTC 起可取完整日」是否对所有 source 成立？加密 24h 源有无例外？  
26. `/history/gaps`：空数组 = 当日无缺口且全日在库？全日不在库是 404 还是 gaps 里有记录？  
27. `date=today` 未封存文件的延迟与完整性如何定义？能否用于近实时分析，还是仅能用 WS？  
28. 单日单 source 体量上限（文档称繁忙源可达数 GB）——批量回灌全历史时，推荐并发与官方 rate limit？429 后重试策略？  
29. 是否提供 **按时间窗** 的 history API（非整日文件），或仅全日 parquet？

---

## E. 与 LP Scanner / DPI 协作边界

30. 若 DPI 入库：Hub 侧是否保证 **字段字典稳定**（列增删提前通知）？SLA 联系人是谁？  
31. 实时路径建议：自研直连 WS，还是只消费 DPI 近实时表？Hub 团队对两种模式的官方建议？  
32. 成交率 / 拒单 / 滑点所需执行数据，Hub 团队建议对接 **哪条产品线 / 哪个文档**（FIX、OMS、TCA）？  
33. 生产事故时（某 LP 断流、某区 host 切换），对外状态页或通知渠道是什么？

---

## F. 会上希望当场确认的「是/否」清单（可投影）

请对下列陈述答复 **是 / 否 / 有条件**：

- [ ] Hub 只提供 order book，不提供 trade tape 与拒单流  
- [ ] History 四区均具备，字段集合一致  
- [ ] `quote_time` / `received_time` 足以做行情路径延迟；不提供订单 RTT  
- [ ] `source`+`symbol` 大小写敏感，必须与 catalog 完全一致  
- [ ] 订阅 `depth=10` 不保证每个 LP 每时每刻都有 10 档  
- [ ] 全历史有存即可通过 `/history` 拉取；保留策略可书面给出  
- [ ] API Key 与 live/history 共用（并澄清是否跨区共用）  
- [ ] 可申请只读生产 key 供自研监控与 Scanner 回测  

---

## 会后请 Hub 团队提供的材料

1. 四区 host 清单 + key 申请指引  
2. Distributor protocol 文档（或等价）  
3. History / Live 字段字典（含各 LP 字段缺失矩阵，若有）  
4. Rate limit / 订阅上限 / 重试建议  
5. Symbol 映射或产品对接人  
6. （若有）已同步 DPI/Databricks 的表说明与延迟 SLA  

---

**我方参考整理：** `docs/dpi-databricks-lp-tick-data-request.md`（对 DPI 的一张表需求）；本清单仅针对 Quote Hub 负责团队。
