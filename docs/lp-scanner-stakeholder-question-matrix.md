# LP Scanner / Quote Hub 接入 — 三方问题总表

**说明：**  
- **责任人** = 应对该问题拍板或答复的团队。  
- **状态** = `待问`（会上提出） / `已有结论`（不必再问，仅作对齐）。  
- **已有结论 / 待确认内容** = 已知答案摘要，或待对方填写。  
- 已知答案来自 Quote Hub Console Developers + History 文档、四区 catalog 解析、以及自研 EKS 迁移材料（2026-12-18）。

---

## 总览

| 责任人 | 范围 |
| --- | --- |
| **Quote Hub 开发团队**（Hytech Hub） | API、商品/LP 覆盖、字段是否支持、实时/历史行为、应用侧协议 |
| **数据团队（DPI）** | Databricks 统一底表、全历史/实时调取、权限与 SLA |
| **System Security / 云端运维** | EKS 部署、出网、密钥、Web 防护、S3/状态桶等安全与基础设施 |

---

## 1. Quote Hub 开发团队

| ID | 主题 | 问题（或陈述） | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| QH-01 | 协议 | 实时行情用什么协议与路径？ | 已有结论 | WebSocket：`wss://<distributor>/quotes`；Header：`Authorization: ApiKey <key>`；订阅 JSON含 `source`+`symbol`+`depth` | Quote Hub 开发 |
| QH-02 | 协议 | 品种目录如何获取？ | 已有结论 | `GET https://<distributor>/catalog`；`source`/`symbol` 与订阅须大小写敏感完全一致 | Quote Hub 开发 |
| QH-03 | 协议 | 历史如何拉取？ | 已有结论 | `GET /history/{source}/{date}`；`format=parquet`（默认）或 `csv.gz`；常 **303** 至区域 S3 预签名（约 1h）；须 follow redirect，**勿**把 ApiKey 带到 S3 | Quote Hub 开发 |
| QH-04 | 协议 | 历史缺口如何查？ | 已有结论 | `GET /history/gaps?date=...`；空数组=无缺口；全日不在库 → 404（文档口径） | Quote Hub 开发 |
| QH-05 | 封存 | 完整日何时可取？ | 已有结论 | 一般 **次日 01:00 UTC** 起可取完整日；`date=today` 为未封存、可能较慢 | Quote Hub 开发 |
| QH-06 | 数据范围 | Hub 提供的是什么数据？ | 已有结论 | **Order book（盘口）**；文档未见 trade tape、拒单、Last Look、Funding/Mark/Index 频道 | Quote Hub 开发 |
| QH-07 | 字段 | History 已文档化的列有哪些？ | 已有结论 | `source`, `symbol`, `quote_time`, `send_time`, `received_time`, `correlation_id`, `price_exponent`, `size_exponent`, `bid_prices`, `bid_sizes`, `ask_prices`, `ask_sizes`；还原：`mantissa * 10^exponent` | Quote Hub 开发 |
| QH-08 | Region | Region 如何划分？ | 已有结论 | 四区：`London` / `Hong Kong` / `tokyo` / `New York`；**每区不同 distributor host**，跨区须换 host | Quote Hub 开发 |
| QH-09 | 覆盖 | 四区 LP / 品种规模（Console 解析）？ | 已有结论 | London ~34 LP / ~2995 instruments；HK ~17 / ~553；tokyo ~23 / ~1070；NY ~30 / ~3642（以现网 catalog 为准，会变） | Quote Hub 开发 |
| QH-10 | Scanner | 哪些 Scanner 指标 Hub 盘口能支撑？ | 已有结论 | 有效价差（报价侧）、目标深度、报价完整性、部分延迟（行情路径）、可用性观测；**成交率/拒单/滑点/订单 RTT 不能**靠 Hub | Quote Hub 开发 |
| QH-11 | Host | 请提供四区正式 **distributor / history host** 清单及变更通知机制 | 待问 | — | Quote Hub 开发 |
| QH-12 | Key | API Key 是全球一把还是每区一把？生产/UAT/只读如何申请与轮换？ | 待问 | 文档仅写 live 与 history 共用同一 key，**未写清是否跨区共用** | Quote Hub 开发 |
| QH-13 | 权限 | 服务账号权限粒度：全 catalog、批量全 source 历史、还是白名单？ | 待问 | — | Quote Hub 开发 |
| QH-14 | 字段 | 是否**所有 LP** 都有 `send_time`？三时间戳是否恒 UTC 纳秒？ | 待问 | 文档称 UTC 纳秒；LP 缺失矩阵未知 | Quote Hub 开发 |
| QH-15 | 字段 | Live WS 推送字段是否与 History parquet **同构**（含 mantissa）？差异清单？ | 待问 | History 字段已知；Live 完整帧协议文档未展开 | Quote Hub 开发 |
| QH-16 | 字段 | 是否有 `sequence` / 消息序号？ | 待问 | 文档未列；Scanner 完整性/丢包需要 | Quote Hub 开发 |
| QH-17 | 字段 | 是否有 `msg_type` 或连上/断开/snapshot/增量等会话事件？ | 待问 | 文档未列 | Quote Hub 开发 |
| QH-18 | 字段 | 是否有 `is_snapshot` 或等价？断线重连是否保证先 snapshot？ | 待问 | 文档未列 | Quote Hub 开发 |
| QH-19 | 字段 | 订阅 `depth=N` 是上限还是保证？档位不足时数组如何表现？ | 待问 | 文档示例 depth=10；不保证每 LP 每时满档 | Quote Hub 开发 |
| QH-20 | 字段 | 是否有仅 top-of-book / mid 的轻量通道？ | 待问 | 已知路径为 depth book 订阅 | Quote Hub 开发 |
| QH-21 | 字段 | **请书面确认**：永不提供 trade/last/拒单/Last Look？执行数据应对接哪一系统？ | 待问 | 文档口径为仅 book；需正式确认与转介 | Quote Hub 开发 |
| QH-22 | 协议 | Distributor protocol 完整文档（心跳、unsubscribe、错误码、背压、最大订阅数）何时可提供？ | 待问 | History 页指向下一篇 protocol，截图未展开 | Quote Hub 开发 |
| QH-23 | 限流 | Live 订阅上限、History 并发与 429 官方重试策略？ | 待问 | 已知 History 同时写文件过多 → 429；细则未知 | Quote Hub 开发 |
| QH-24 | 历史 | 各 region/source **最早可回溯日**与保留/删数通知策略？ | 待问 | — | Quote Hub 开发 |
| QH-25 | 历史 | 是否支持按时间窗拉取（非整日文件）？`today` 未封存能否当近实时？ | 待问 | 已知主要为整日文件；近实时正式路径应为 WS | Quote Hub 开发 |
| QH-26 | 映射 | 公司内部品种 ↔ Hub `(region,source,symbol)` 是否有官方映射？维护方？ | 待问 | 自研有部分解析/对照，**非官方权威** | Quote Hub 开发 + 产品/交易目录（协同） |
| QH-27 | 覆盖 | 是否有「公司在交易清单 vs Hub 覆盖率」报表或对接流程？ | 待问 | 自研已做四区 LP×品种解析，可作对照底稿 | Quote Hub 开发 |
| QH-28 | 应用 | 是否已有/计划把 Hub 数据同步进 **DPI Databricks**？若有，表名与延迟？ | 待问 | 决定自研直连 Hub 还是只消费仓表 | Quote Hub 开发（知会 DPI） |
| QH-29 | 运维 | LP 断流 / 换 host 的对外通知渠道或状态页？ | 待问 | — | Quote Hub 开发 |
| QH-30 | S3 | History 预签名 S3 的**固定域名/桶列表**（供 Security 放行）？ | 待问 | 须 follow 303；具体域名需官方给出 | Quote Hub 开发（交 System Security） |

---

## 2. 数据团队（DPI）

| ID | 主题 | 问题（或陈述） | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| DPI-01 | 目标 | 需求方要什么？ | 已有结论 | **一张统一表/视图**（建议 `vw_lp_scanner_raw`）供 LP Scanner；含盘口原始字段 +（若有）执行对齐字段；**全历史 + 实时/近实时**同表同字段 | 提需方（报价自研）→ DPI |
| DPI-02 | 范围 | 商品与 LP 范围？ | 已有结论 | 公司全部在交易商品 × Quote Hub 全部 LP × 四 region；下架可标状态，历史保留 | 提需方 → DPI |
| DPI-03 | 非目标 | DPI 是否要算 Scanner 分数？ | 已有结论 | **否**；评分自研；DPI 只给原始数据 | 提需方 → DPI |
| DPI-04 | 非目标 | 是否替代 Hub WS？ | 已有结论 | **否**；不减免 Databricks 近实时增量义务 | 提需方 → DPI |
| DPI-05 | 自研可产 | 哪些不强制 DPI 建？ | 已有结论 | mid/spread/深度/交叉盘/陈旧/行情路径延迟；编辑型评分；机房探针；Yahoo 等公网对照价 | 提需方 → DPI |
| DPI-06 | 落表 | 是否同意对外只暴露 **一张** 表/视图？物理是否可拆、如何拼？ | 待问 | 需求文档已建议；待 DPI 方案确认 | DPI |
| DPI-07 | 字段 | 盘口列是否按 Hub History 字典落地（含多档 bid/ask、三时间戳、exponent）？ | 待问 | 需求字段表已列；待 DPI 确认可映射源 | DPI（依赖 QH 源） |
| DPI-08 | 字段 | 执行列（order/fill/reject/last look）公司是否已有仓？能否并入同一视图？ | 待问 | Hub **无**执行流；若无仓请书面确认「本期仅盘口」 | DPI + 执行/FIX 数据 Owner |
| DPI-09 | 历史 | 全历史「有存即须可查」能否承诺？最早日期按 LP/region 清单？ | 待问 | — | DPI |
| DPI-10 | 实时 | 近实时写入方式与延迟 SLA（日级底线 / 分钟 / 秒）书面承诺？ | 待问 | — | DPI |
| DPI-11 | 调取 | 拉取方式：SQL Warehouse / JDBC / API？只读服务账号申请流程？ | 待问 | — | DPI |
| DPI-12 | 调取 | 请提供：catalog.schema 全名、全日 SQL 样例、按 `ingest_time` 增量样例、按 symbol·LP·region 过滤样例 | 待问 | — | DPI |
| DPI-13 | 调取 | 速率限制、并发、费用注意事项？ | 待问 | — | DPI |
| DPI-14 | 缺口 | 是否物化 gap 信息（`gap_flag`/`gap_reason` 或等价）以便验收完整性？ | 待问 | Hub 有 `/history/gaps`；仓侧如何同步待定 | DPI |
| DPI-15 | 映射 | `company_symbol` 映射权威源是否由 DPI 维护，还是消费产品中心表？ | 待问 | — | DPI + 产品目录 Owner |
| DPI-16 | 对账 | 能否提供与 Quote Hub catalog/history 的行数、日覆盖对账样例？ | 待问 | 验收标准已写在需求/JIRA | DPI |
| DPI-17 | 协作 | Hub 直连 vs 只消费 Databricks：DPI 官方建议？字段变更通知 SLA？ | 待问 | 与 QH-28 联动 | DPI（协同 Quote Hub） |
| DPI-18 | 分期 | 一期仅 book + 拉取账号，二期执行字段——DPI 是否接受该分期？ | 待问 | 提需方建议同批交付历史+实时 book | DPI |

---

## 3. System Security / 云端运维

| ID | 主题 | 问题（或陈述） | 状态 | 已有结论 / 待确认内容 | 责任人 |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | 运行时 | 自研应用 EKS 路径技术形态？ | 已有结论 | Node 22 长驻进程 + Dockerfile；监听 `PORT`（默认 3000）；`GET /healthz`；耐久状态走 S3（`STATE_S3_BUCKET`），不再依赖 Vercel Blob/Cron | System Security / 云端运维（应用侧已改完） |
| SEC-02 | Cron | EKS 上 cron 如何鉴权？ | 已有结论 | `Authorization: Bearer $CRON_SECRET`；忽略 Vercel cron header | 云端运维 |
| SEC-03 | Lark | 生产必填 Lark 相关 env？Encrypt Key？ | 已有结论 | 必填 `LARK_APP_ID` / `LARK_APP_SECRET` / `LARK_VERIFICATION_TOKEN`；**Encrypt Key 保持 OFF**（未做解密） | 云端运维 + Lark 配置 Owner |
| SEC-04 | 密钥 | 聊天群 ID 是否还硬编码？ | 已有结论 | 已改为仅 env（`LARK_*_CHAT_ID`）；无硬编码 `oc_*` 回退 | 应用侧已完成 → 运维注入 env |
| SEC-05 | 出网 | 应用需访问哪些外部依赖？ | 已有结论（部分） | Quote Hub：**WSS** distributor + **HTTPS** history 及 **303 后的区域 S3**；另有 Quote API、Lark、（可选）LLM、`QUOTE_OPS_BASE` 知识库。**具体 Hub host/S3 域名待 QH-11/30** | System Security |
| SEC-06 | 出网 | 请基于 Hub 提供的 host/S3 列表，配置 EKS **egress allowlist**（WSS + HTTPS + S3） | 待问 | 依赖 QH-11、QH-30 | System Security |
| SEC-07 | 密钥 | Quote Hub ApiKey、Databricks token 在 EKS 的注入方式（K8s Secret / 外部密钥机）与轮换流程？ | 待问 | 不可进镜像/Git；与现有 `LARK_*` / `CRON_SECRET` 同级管理 | System Security |
| SEC-08 | 密钥 | 历史曾出现在仓库的 App Secret / desk token：**是否已轮换**？ | 待问 | 应用侧已清树内密钥；**轮换必须运维在控制台执行** | System Security / Lark Owner |
| SEC-09 | Web | Web UI 防护方案拍板：网关 SSO / IP 白名单 / 暂留 demo login？ | 待问 | Demo 登录**不是**生产级认证；未拍板前不宜对公网开放 | System Security + 产品 |
| SEC-10 | Web | 若走网关：回调 URL、`PUBLIC_BASE_URL` / `INTERNAL_BASE_URL`、Lark webhook 白名单如何配？ | 待问 | 应用已支持 env 配置公网/集群内 URL | System Security |
| SEC-11 | 存储 | `STATE_S3_BUCKET` 桶策略：加密、跨账号、最小权限 IAM、备份与保留？ | 待问 | 生产**必填**该桶；策略细则待运维 | System Security |
| SEC-12 | 存储 | Vercel Blob → S3：**冷启动**还是一次性迁移历史？ | 待问 | 代码路径已切 S3；数据迁移 go/no-go 未定（影响告警历史等） | System Security + 产品 |
| SEC-13 | 网络 | 内网 Quote API 是否需 `PRICE_ALARM_ALLOW_PRIVATE_URL=1`？私网 DNS/Service 怎么指？ | 待问 | 应用已支持该开关 | System Security |
| SEC-14 | 副本 | 当前是否单副本？若多副本，`/tmp` 去重是否要改共享锁/队列？ | 待问 | 文档假设单副本；HA 前可维持 | System Security |
| SEC-15 | 镜像 | 镜像仓库、扫描策略、base image 更新责任人？ | 待问 | 应用提供 `Dockerfile`；发布流水线在 GitLab/EKS 侧 | System Security |
| SEC-16 | Databricks | 自研 Pod 访问 Databricks（JDBC/SQL Warehouse）的网络路径与认证（PAT/SP）安全基线？ | 待问 | 依赖 DPI-11；Security 审出网与密钥 | System Security（协同 DPI） |
| SEC-17 | 审计 | Hub/DPI 拉数日志、密钥使用审计、异常告警谁承接？ | 待问 | — | System Security |
| SEC-18 | 决策 | LLM 多供应商密钥在 staging/prod 保留哪些？ | 待问 | 应用支持多 LLM；裁剪前需确认 desk 用法 | System Security + 产品 |
| SEC-19 | 决策 | `cron-tick` / `weekly-demo` 保留、替换还是删除？ | 待问 | 非 Must；影响调度入口 | 云端运维 + 产品 |

---

## 4. 跨团队依赖（开会顺序建议）

```text
① Quote Hub 开发（QH-11~30）
      → 给出 host、key 规则、字段缺失矩阵、S3 域名、是否已进仓
② System Security（SEC-06~17，用上①的域名）
      → egress、Secret、Web 防护、S3 桶策略
③ DPI（DPI-06~18）
      → 一张表方案、全历史+实时 SLA、只读账号
      → 若 QH-28 已进仓，优先对齐现有表而非重复建设
```

---

## 5. 会后材料清单（按责任人）

| 责任人 | 请提供 |
| --- | --- |
| Quote Hub 开发 | 四区 host；key 申请；字段字典/缺失矩阵；protocol 文档；限流；S3 域名列表；映射对接人；是否已同步 DPI |
| DPI | 表/视图全名；字段字典；只读账号；全日+增量 SQL；两套 SLA；是否含执行数据书面确认；对账样例 |
| System Security | egress 规则；Secret 方案与轮换证明；Web 防护方案；S3 桶 IAM/加密；Databricks 出网基线；Blob→S3 数据 go/no-go |

---

**关联文档：**  
- 对 DPI 需求模板：`docs/dpi-databricks-lp-tick-data-request.md`  
- JIRA 描述：`docs/dpi-lp-scanner-jira-description.md`  
- Hub 单方问题底稿：`docs/quote-hub-team-discussion-questions.md`
