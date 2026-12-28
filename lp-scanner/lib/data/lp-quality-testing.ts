export type GuideSection = {
  id: string;
  titleEn: string;
  titleZh: string;
  bodyEn: string[];
  bodyZh: string[];
  bulletsEn?: string[];
  bulletsZh?: string[];
};

export type MetricRow = {
  metricEn: string;
  metricZh: string;
  whatEn: string;
  whatZh: string;
  howEn: string;
  howZh: string;
  targetEn: string;
  targetZh: string;
};

export type PhaseRow = {
  phaseEn: string;
  phaseZh: string;
  goalEn: string;
  goalZh: string;
  actionsEn: string[];
  actionsZh: string[];
};

export type TestModeRow = {
  modeEn: string;
  modeZh: string;
  providerEn: string;
  providerZh: string;
  testsEn: string;
  testsZh: string;
};

export const GUIDE_INTRO = {
  updatedAt: "2026-12-09",
  titleEn: "How to use LP Scanner — CFD broker LP quality methodology",
  titleZh: "如何使用 LP Scanner — CFD 经纪商 LP 质量方法论",
  leadEn:
    "Use this page as the operating manual: how to read repository scores, what to ask an LP, and how to prove quote quality with UAT, backtests, live shadowing and small fills. Advertised top-of-book spreads are not quality — quality is what clients receive when size, session, volatility and last-look behaviour collide. Follow the eight steps below in order for a new LP or new product; skip only when an already-live connection makes full re-certification unnecessary.",
  leadZh:
    "本页是操作手册：如何读仓库评分、向 LP 问什么、以及如何用 UAT / 回测 / 实时影子 / 小额实盘证明报价质量。宣传最优买卖价差不等于质量——质量体现在订单规模、时段、波动与 last look 叠加时客户实际拿到的结果。新 LP 或新品种请按下列八步顺序推进；仅当连接已在生产且未变更时，才可跳过完整复认证。",
};

/** Canonical quote-quality methodology: LP env + broker tests, combined. */
export const FINAL_METHODOLOGY = {
  id: "methodology",
  titleEn: "Final methodology — combine LP environments with broker tests",
  titleZh: "最终方法论 — LP 测试环境与经纪商自测并用",
  principleEn: [
    "LP Demo/UAT and broker-owned backtesting answer different questions. Institutional LPs often offer Demo/UAT, but not every LP does, and UAT liquidity, latency and fill quality are not guaranteed to match production.",
    "Prefer the combined pipeline for new symbols or new LPs. For an LP already live at Vantage where only a new product is added, reuse the existing connection: production market-data shadow first, then small live execution — full FIX/API re-certification is usually unnecessary.",
  ],
  principleZh: [
    "LP Demo/UAT 与经纪商自建回测解决的是不同问题。机构级 LP 通常可提供 Demo/UAT，但不保证每家都有，也不保证测试环境与生产在流动性、延迟和成交质量上一致。",
    "新品种或新 LP 优先走完整串联流水线。对 Vantage 而言，若 LP 已接入、只是新增商品：优先复用现有连接，取得新商品生产行情做影子测试，再做小额执行验证——通常不必每次重新做完整 LP 接口认证。",
  ],
  pipelineEn:
    "LP UAT → historical backtest → live quote shadow → small live validation → go-live",
  pipelineZh:
    "LP UAT → 历史数据回测 → 真实行情影子测试 → 小额实盘验证 → 上线",
  pipelineShortEn:
    "Already-connected LP + new product: production MD shadow → small live fills → go-live (skip full UAT re-cert unless connectivity changed)",
  pipelineShortZh:
    "已接入 LP + 新商品：生产行情影子 → 小额实盘 → 上线（连接未变则跳过完整 UAT 复认证）",
  caveatsEn: [
    "Historical backtest: good for quote quality and anomaly rules; cannot reliably replay true network latency, last look or rejects.",
    "LP UAT: mainly validates interface and trade workflow; not a proxy for production liquidity.",
    "Live shadow: best for comparing real quote stability, gaps and latency across LPs.",
    "Small live: final proof of fill rate, slippage, last look and hedge cost.",
  ],
  caveatsZh: [
    "历史回测：可测报价质量与异常检测规则，但无法可靠还原真实网络延迟、Last Look 和成交拒绝。",
    "LP UAT：主要验证接口与交易流程，不代表真实生产流动性。",
    "实时影子测试：最适合比较不同 LP 的实际报价稳定性、断流与延迟。",
    "小额实盘：最终验证真实成交率、滑点、Last Look 与对冲成本。",
  ],
};

export const TEST_MODES: TestModeRow[] = [
  {
    modeEn: "LP Demo / UAT",
    modeZh: "LP Demo / UAT",
    providerEn: "LP (not always available)",
    providerZh: "LP 提供（不一定都有）",
    testsEn: "FIX/API connect, MD subscribe, simulated orders, rejects, fault handling",
    testsZh: "FIX/API 连接、行情订阅、模拟下单、拒单、故障处理",
  },
  {
    modeEn: "Historical backtest",
    modeZh: "历史数据回测",
    providerEn: "Broker-owned",
    providerZh: "经纪商自己做",
    testsEn: "Spread, price deviation, jump anomalies, volatility, quote stability",
    testsZh: "价差、价格偏离、异常跳价、波动率、报价稳定性",
  },
  {
    modeEn: "Live quote shadow",
    modeZh: "实时行情影子测试",
    providerEn: "Broker on live LP MD",
    providerZh: "经纪商接入真实 LP 行情",
    testsEn: "Live latency, gaps/dropouts, quote quality, cross-LP comparison",
    testsZh: "实时延迟、断流、报价质量、不同 LP 表现对比",
  },
  {
    modeEn: "Small live fills",
    modeZh: "小额真实成交测试",
    providerEn: "Broker + LP jointly",
    providerZh: "经纪商与 LP 协作",
    testsEn: "Fill rate, slippage, last look, hedge cost",
    testsZh: "实际 Fill Rate、Slippage、Last Look、对冲成本",
  },
];

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "principle",
    titleEn: "1. Start from your flow model, not a spread sheet",
    titleZh: "1. 从自身流量模型出发，而非价差表",
    bodyEn: [
      "LP Scanner’s repository scores and this guide only make sense after you write down your own flow model. Before comparing any LP marketing sheet, decide which products must be externally A-booked versus internalised, and which client segments drive the risk.",
      "Map average and peak ticket size, session mix (Asia / London / NY), product set (FX, metals, indices, oil, crypto CFDs), client geography, and whether flow is retail, VIP, or institutional. Instrument-specific liquidity always beats “one LP for everything”.",
      "Use Home → product search to shortlist LPs that already cover the symbol, then open each LP card in Repository for hours, cost tier, latency profile and regulation tags. Treat those as screening inputs — not as live TCA proof.",
      "Decide the counterparty architecture early: Prime of Prime, direct institutional venue, crypto exchange hedge, or a multi-LP aggregation hub. Credit lines, capital, and tech capacity constrain that choice before any Demo.",
    ],
    bodyZh: [
      "LP Scanner 仓库评分与本指南，只有在你先写清自身流量模型后才有意义。对比任何 LP 营销价差表之前，先界定哪些品种必须外部 A-book、哪些可内部化，以及哪些客户分层驱动风险。",
      "梳理平均/峰值订单规模、时段结构（亚太/伦敦/纽约）、产品集（外汇、贵金属、指数、原油、加密 CFD）、客户地域，以及流量是零售、VIP 还是机构。按品种选流动性，永远优于“一家 LP 打天下”。",
      "用首页→按品种搜索筛出已覆盖该标的的 LP，再在 LP仓库卡片查看时段、成本档、延迟档与监管标签。这些只是筛选输入——不是实盘 TCA 证明。",
      "尽早决定对手方架构：主经纪商（PoP）、直连机构场所、加密交易所对冲，还是多 LP 聚合中枢。授信、资本与技术能力在任何 Demo 之前就构成硬约束。",
    ],
    bulletsEn: [
      "Write the A-book vs B-book split and max external ticket by symbol.",
      "List must-cover sessions (e.g. 24/5 metals vs 24/7 crypto).",
      "Shortlist ≥3 LPs from Repository/Knowledge that match the product family.",
      "Note credit / capital / colo constraints before requesting Demo access.",
      "Record why each candidate is in or out — reuse the note in PoC kickoff.",
    ],
    bulletsZh: [
      "写清 A-book / B-book 切分及按品种的最大外部单量。",
      "列出必须覆盖的时段（如贵金属 24/5 vs 加密 24/7）。",
      "从 LP仓库/知识库至少筛出 3 家匹配该品种家族的候选。",
      "申请 Demo 前先记下授信 / 资本 / 机房约束。",
      "记录每家入选或淘汰原因，供 PoC 启动会复用。",
    ],
  },
  {
    id: "executable",
    titleEn: "2. Measure executable liquidity, not marketing quotes",
    titleZh: "2. 度量可成交流动性，而非营销报价",
    bodyEn: [
      "Marketing TOB spreads are not executable quality. Ask the LP (and measure yourself) for depth-by-level, fill ratios, reject rates, partial-fill behaviour, average and tail latency, and slippage distributions — including during economic releases.",
      "Evaluate both positive and negative slippage. Persistent one-sided negative outcomes usually signal latency disadvantage, asymmetric last look, or bad routing — not “bad luck”.",
      "Always test at the notional sizes your clients actually trade (1× / 5× / 20× average ticket). A feed can look tight at micro size and gap when the ticket grows.",
      "In LP Scanner quality runs, public market ticks and history K-lines are market context only. Treat repository pricing/coverage scores as proxies until you have sweep and TCA samples from Demo/UAT or small live fills.",
    ],
    bodyZh: [
      "营销最优买卖价差不是可成交质量。向 LP 索取（并自己量）按档深度、成交率、拒单率、部分成交行为、平均与尾部延迟、滑点分布——并覆盖重要经济数据时段。",
      "正负滑点都要看。持续单边负滑点通常指向延迟劣势、不对称 last look 或路由问题——不是“运气不好”。",
      "务必按客户真实名义规模测试（平均单量 1× / 5× / 20×）。微单看起来很紧，大单可能立刻跳空。",
      "在 LP Scanner 质量研究中，公开行情与历史 K 线只作市况背景。在取得 Demo/UAT 扫单或小额实盘 TCA 样本前，仓库的定价/覆盖分只能当代理分。",
    ],
    bulletsEn: [
      "Request L1–L5 depth snapshots at your ticket sizes, not only TOB.",
      "Log fill ratio and partial-fill residuals by symbol and session.",
      "Collect slippage histograms for quiet vs news windows.",
      "Run sweep tests at 1× / 5× / 20× average ticket.",
      "Never promote an LP on marketing spread alone — require executable evidence.",
    ],
    bulletsZh: [
      "按你的单量索取 L1–L5 深度快照，不要只看最优价。",
      "按品种与时段记录成交率与部分成交残量。",
      "分别收集平静市与新闻窗的滑点直方图。",
      "按平均单量 1× / 5× / 20× 做扫单测试。",
      "禁止仅凭营销价差推进上线——必须有可成交证据。",
    ],
  },
  {
    id: "lastlook",
    titleEn: "3. Interrogate last look and fill policy",
    titleZh: "3. 核查 last look 与成交政策",
    bodyEn: [
      "Last look is not automatically unacceptable — opacity is. Demand a written policy: whether last look applies, on which instruments, for how many milliseconds, and what reject codes clients will see.",
      "Measure reject rates in fast markets separately from quiet books. A teaser quote that rejects when clients need a fill is more expensive than a slightly wider but reliable price.",
      "Capture reject reason codes from your own controlled flow (Demo/UAT or small live), not only from the sales deck. Map codes to price / size / last-look / technical buckets.",
      "LP Scanner marks Last-look / reject steps as needing live data when no public API exists — that gap is intentional. Use the How-to-get links and LP BD contacts to schedule a PoC that produces those samples.",
    ],
    bodyZh: [
      "Last look 并非天然不可接受——不透明才是。要求书面政策：是否启用、适用哪些品种、持有多少毫秒、客户会看到哪些拒单码。",
      "快市拒单率与平静市分开统计。客户急需成交时频繁拒单的“诱饵盘”，比略宽但稳定可成交的价格更贵。",
      "用自有受控流（Demo/UAT 或小额实盘）统计拒单原因码，不要只看销售材料。把码映射到价格 / 规模 / last look / 技术几类。",
      "当无公开 API 时，LP Scanner 会把 Last-look / 拒单步骤标为需实盘数据——这是有意的缺口。用“如何获取”链接与 LP 商务联系安排能产出样本的 PoC。",
    ],
    bulletsEn: [
      "Obtain written last-look windows per asset class.",
      "Ask for historical reject-rate charts in news windows.",
      "Instrument your PoC to log FIX reject codes end-to-end.",
      "Compare effective cost of “tight + high reject” vs “wider + high fill”.",
      "Escalate if reject spikes appear only after you increase ticket size.",
    ],
    bulletsZh: [
      "拿到分资产类别的书面 last-look 时长。",
      "索取新闻窗历史拒单率图表。",
      "在 PoC 中端到端记录 FIX 拒单码。",
      "对比“紧价差+高拒单”与“略宽+高成交”的有效成本。",
      "若拒单只在单量放大后飙升，立即升级排查。",
    ],
  },
  {
    id: "counterparty",
    titleEn: "4. Counterparty, credit and safeguarding diligence",
    titleZh: "4. 对手方、授信与资金安全尽调",
    bodyEn: [
      "Confirm the exact legal entity, regulator register entry, ownership, capitalisation, and where the trading relationship is booked. Brand names on a website are not the contracting entity.",
      "Model prefunding versus credit lines, margin-call timing, close-out rights, segregation of collateral, and default waterfalls. Weak credit terms can erase years of “cheap spread” savings in one stress week.",
      "Cross-check Repository regulation tags against public registers (FCA / ASIC web search — usually no free machine-readable API). Flag Unverified tags before any production flow.",
      "Use Integration feasibility in the quality report for commercial API notes, fee calculation hints, and BD/sales contact paths — then validate every field with the counterparty’s written schedule.",
    ],
    bodyZh: [
      "确认精确法律实体、监管登记、股权结构、资本实力，以及交易关系落在哪一实体。官网上的品牌名 ≠ 签约主体。",
      "建模预存资金 vs 授信、追保时点、平仓权利、保证金隔离与违约清偿顺序。授信条款薄弱时，一周压力市就能抹掉多年“便宜价差”的节省。",
      "用公开登记册（FCA / ASIC 网页搜索——通常无免费机器可读 API）核对仓库监管标签。任何生产流量前先处理“未核实”标签。",
      "质量报告中的接入可行性提供商用接口说明、费用计算提示与商务联系路径——每一项仍须用对方书面附表校准。",
    ],
    bulletsEn: [
      "Match contracting entity name to the licence register entry.",
      "Document credit limit, haircuts, and margin-call clock.",
      "Review segregation / client-money wording with legal.",
      "Reject Unverified regulation tags for production routing.",
      "Save BD contacts and fee schedules next to the LP card notes.",
    ],
    bulletsZh: [
      "将签约实体名与牌照登记条目一一对应。",
      "书面记录授信额度、折扣与追保时钟。",
      "与法务审阅隔离 / 客户资金条款。",
      "监管标签为“未核实”的不得进入生产路由。",
      "把商务联系人与费用表存进该 LP 卡片备注旁。",
    ],
  },
  {
    id: "tech",
    titleEn: "5. Technology, connectivity and observability",
    titleZh: "5. 技术、连通性与可观测性",
    bodyEn: [
      "Measure quote-to-ack and order-to-fill latency on your real path (platform → bridge → LP → execution report), including p95/p99 under load. Prefer clocks synchronised to the same time source.",
      "Certify FIX conformance, sequence recovery, disconnect/reconnect, drop-copy, symbol mapping (digits, contract size), feed gaps, price freezes and failover. A pretty website TTFB is not trading latency.",
      "Dealing desks need real-time visibility into quotes, routes, rejects, markups and exposure. Without observability, “best execution” cannot be evidenced after go-live.",
      "LP Scanner website probes only show reachability/TTFB for LP sites — use them as a crude health signal, then schedule colo FIX tests for true quote→ack numbers.",
    ],
    bodyZh: [
      "在真实路径上测量报价到确认、订单到成交延迟（平台→桥→LP→成交回报），含负载下的 p95/p99。时钟尽量同源同步。",
      "认证 FIX 一致性、序号恢复、断线重连、drop copy、品种映射（小数位、合约规模）、行情空洞、价格冻结与故障切换。官网 TTFB 好看 ≠ 交易延迟。",
      "交易台需实时可见报价、路由、拒单、加点与敞口。没有可观测性，上线后无法举证“最佳执行”。",
      "LP Scanner 的官网探测只反映可达性/TTFB——当作粗健康信号，真正的 quote→ack 数字仍需机房 FIX 实测。",
    ],
    bulletsEn: [
      "Run FIX certification scripts and keep the conformance report.",
      "Simulate disconnect / sequence gap / session restart.",
      "Verify drop-copy fields needed for TCA and rejects.",
      "Measure p50 / p95 / p99 quote→ack from your colo.",
      "Wire desk dashboards before any material client flow.",
    ],
    bulletsZh: [
      "跑 FIX 认证脚本并归档一致性报告。",
      "模拟断线 / 序号缺口 / 会话重启。",
      "核对 TCA 与拒单所需的 drop-copy 字段。",
      "在自有机房测 quote→ack 的 p50 / p95 / p99。",
      "在放量客户流之前接通交易台看板。",
    ],
  },
  {
    id: "stress",
    titleEn: "6. Stress across the sessions that hurt",
    titleZh: "6. 在“会疼”的时段做压力测试",
    bodyEn: [
      "Quiet mid-day London books are not enough. Schedule tests for NFP / central-bank decisions, cash-equity opens, rollover windows, thin Asia hours, crypto weekend gaps (for crypto hedges), and geopolitical spikes.",
      "Compare all-in effective cost (spread + slippage + fees + financing) under each regime. The cheapest quiet-market LP often becomes the most expensive under stress.",
      "Historical daily K-lines in LP Scanner help frame volatility context for quoting-quality analysis — they do not replace stress-window live fills. When the stress step is skipped for missing paid APIs, treat that as a hard PoC backlog item.",
      "Document pass/fail criteria before the window (e.g. max reject rate, max adverse slippage, max freeze duration) so sales pressure cannot redefine “good” after the fact.",
    ],
    bodyZh: [
      "仅测伦敦午间不够。应预约覆盖非农/央行决议、现货开盘、展期窗口、亚太清淡时段、加密周末跳空（若做加密对冲）与地缘冲击。",
      "在各市况下比较综合有效成本（价差+滑点+费用+融资）。平静市最便宜的 LP，压力下常变最贵。",
      "LP Scanner 中的历史日 K 线只为报价质量提供波动背景——不能替代压力窗实盘成交。若因缺少需购买 API 而跳过压力步骤，应记为硬性 PoC 待办。",
      "窗口开始前写清通过/失败标准（如最高拒单率、最大不利滑点、最长冻结时长），避免事后被销售话术重新定义“好”。",
    ],
    bulletsEn: [
      "Publish a stress calendar (NFP, CB, opens, rollover, thin Asia).",
      "Pre-agree reject / slippage / freeze thresholds.",
      "Capture quiet vs stress TCA side by side per LP.",
      "Include crypto weekend gaps when hedging crypto CFDs.",
      "Do not go-live on quiet-market samples alone.",
    ],
    bulletsZh: [
      "发布压力日历（非农、央行、开盘、展期、清淡亚太）。",
      "事先约定拒单 / 滑点 / 冻结阈值。",
      "按 LP 并排保存平静市与压力市 TCA。",
      "对冲加密 CFD 时纳入周末跳空。",
      "禁止仅凭平静市样本上线。",
    ],
  },
  {
    id: "multi",
    titleEn: "7. Single LP vs multi-LP aggregation",
    titleZh: "7. 单 LP 与多 LP 聚合",
    bodyEn: [
      "After quality runs, LP Scanner recommends a quoting mode: weighted aggregation, cascade fail-over, or single LP — based on product-relative scores and concentration risk. Treat that headline as a starting design, then validate with your SOR.",
      "Multi-LP setups need extra tests: SOR policies (best price, fastest fill, depth aggregation), partial-fill residual routing, cross-LP arbitrage artefacts, and automatic failover when one venue dies.",
      "Avoid single-source concentration without inventing needless complexity. A practical pattern is primary + qualified secondary + clear switch rules, reviewed by provider, asset class, symbol and client segment.",
      "Integration feasibility panels show commercial API / fee / BD paths for priority LPs — use them to sequence onboarding, not as a substitute for legal and ops sign-off.",
    ],
    bodyZh: [
      "质量研究结束后，LP Scanner 会建议报价模式：权重聚合、级联备援或单一 LP——依据品种相对评分与集中度风险。把该结论当作设计起点，再用你的 SOR 验证。",
      "多 LP 需额外测试：智能路由策略（最优价、最快成交、深度聚合）、部分成交残量路由、跨 LP 套利伪影、单场所宕机时的自动切换。",
      "避免单源集中，也不要无谓复杂化。务实模式是主源 + 合格备源 + 明确切换规则，并按提供商、资产类别、品种与客户分层复盘。",
      "接入可行性面板给出优先 LP 的商用接口 / 费用 / 商务路径——用于排序接入，不能替代法务与运营签字。",
    ],
    bulletsEn: [
      "Pick aggregation / cascade / single with written switch rules.",
      "Simulate primary outage and measure residual routing.",
      "Check for crossed or locked markets across LPs.",
      "Cap concentration per LP and per asset class.",
      "Onboard secondary LP before raising primary ticket sizes.",
    ],
    bulletsZh: [
      "选定聚合 / 级联 / 单一模式并写清切换规则。",
      "模拟主源宕机并测量残量路由。",
      "检查跨 LP 交叉盘或锁定价。",
      "按 LP 与资产类别设置集中度上限。",
      "放大主源单量前先完成备源接入。",
    ],
  },
  {
    id: "ongoing",
    titleEn: "8. Continuous best-execution monitoring (post go-live)",
    titleZh: "8. 上线后的持续最佳执行监控",
    bodyEn: [
      "Go-live is not the end of testing. Industry execution-quality programmes (e.g. MiFID-style monitoring disclosed by CFD brokers) track real-time price updates, instrument-level spreads, speed, depth, price freezes, price jumps and slippage symmetry.",
      "Feed LP prices through near-real-time checks before clients see them; weekly-benchmark LP averages versus external sources; investigate asymmetric slippage by order type (market, stop, limit).",
      "Set SLAs for uptime, quote availability, fill ratio, latency, reject rate and escalation response. Review monthly and after every material market event — keep the evidence pack that supervisors or auditors may request.",
      "Re-run LP Scanner product quality when adding symbols or changing routing weights. New public API context helps, but only live TCA / reject / stress samples close the data-availability bottleneck.",
    ],
    bodyZh: [
      "上线不是测试的终点。行业执行质量方案（如 CFD 经纪商披露的类 MiFID 监控）跟踪实时价格更新、单品种价差、速度、深度、价格冻结、跳价与滑点对称性。",
      "客户可见前对 LP 报价做近实时校验；每周将 LP 均价与外部源对标；按订单类型（市价/止损/限价）排查不对称滑点。",
      "为可用性、报价可得性、成交率、延迟、拒单率与升级响应设 SLA。每月及每次重大市况后复盘——保留监管或审计可能索取的证据包。",
      "新增品种或调整路由权重时，重跑 LP Scanner 品种质量研究。新的公开 API 背景有帮助，但只有实盘 TCA / 拒单 / 压力样本才能消除数据可得性瓶颈。",
    ],
    bulletsEn: [
      "Define SLA thresholds and escalation owners before go-live.",
      "Enable pre-client quote integrity checks (freeze / jump / stale).",
      "Weekly external mid benchmark per priority symbol.",
      "Monthly best-execution pack: fills, rejects, slippage symmetry.",
      "Re-scan after routing or product-universe changes.",
    ],
    bulletsZh: [
      "上线前写清 SLA 阈值与升级负责人。",
      "启用客户可见前的报价完整性检查（冻结/跳价/陈旧）。",
      "对优先品种做每周外部中间价对标。",
      "每月最佳执行证据包：成交、拒单、滑点对称性。",
      "路由或品种池变更后重新扫描。",
    ],
  },
];

export const METRICS: MetricRow[] = [
  {
    metricEn: "Effective spread / cost",
    metricZh: "有效价差 / 成本",
    whatEn: "All-in cost vs mid or vs external benchmark",
    whatZh: "相对中间价或外部基准的综合成本",
    howEn: "TCA on fills incl. commission, markup, financing",
    howZh: "对成交做 TCA，含佣金、加点、融资",
    targetEn: "Competitive vs peer set by symbol/session",
    targetZh: "按品种/时段相对同业有竞争力",
  },
  {
    metricEn: "Depth at ticket size",
    metricZh: "目标单量处深度",
    whatEn: "Volume available across levels at your sizes",
    whatZh: "在你常用规模下各档可成交量",
    howEn: "Snapshot + sweep tests at 1× / 5× / 20× avg ticket",
    howZh: "按平均单量 1×/5×/20× 做快照与扫单测试",
    targetEn: "Stable average fill price as size rises",
    targetZh: "规模上升时成交均价仍稳定",
  },
  {
    metricEn: "Fill ratio",
    metricZh: "成交率",
    whatEn: "% of orders fully filled",
    whatZh: "完全成交订单占比",
    howEn: "Stratify by symbol, size, session, volatility bucket",
    howZh: "按品种、规模、时段、波动分桶统计",
    targetEn: "High on liquid books; investigate drops in stress",
    targetZh: "流动品种保持高位；压力下下降需排查",
  },
  {
    metricEn: "Reject rate + reasons",
    metricZh: "拒单率 + 原因",
    whatEn: "Price / size / last-look / tech rejects",
    whatZh: "价格/规模/last look/技术拒单",
    howEn: "Classify FIX reject codes from live PoC",
    howZh: "用 PoC 实盘 FIX 拒单码分类",
    targetEn: "Transparent; no volatility spike surprises",
    targetZh: "透明；波动期无异常飙升",
  },
  {
    metricEn: "Slippage symmetry",
    metricZh: "滑点对称性",
    whatEn: "Balance of positive vs negative slippage",
    whatZh: "正负滑点是否平衡",
    howEn: "By order type (market, stop, limit) and LP",
    howZh: "按订单类型（市价/止损/限价）与 LP 统计",
    targetEn: "Near-symmetric; investigate bias",
    targetZh: "接近对称；有偏需调查",
  },
  {
    metricEn: "Latency (avg / p95 / p99)",
    metricZh: "延迟（均值 / p95 / p99）",
    whatEn: "Quote path + order round-trip from your colo",
    whatZh: "自你机房的报价路径与订单往返",
    howEn: "Synced clocks; load + peak message tests",
    howZh: "时钟同步；含负载与峰值报文测试",
    targetEn: "Stable under load; match flow sensitivity",
    targetZh: "负载下稳定；匹配流量敏感度",
  },
  {
    metricEn: "Quote integrity",
    metricZh: "报价完整性",
    whatEn: "Gaps, freezes, crossed markets, stale ticks",
    whatZh: "空洞、冻结、交叉盘、陈旧 tick",
    howEn: "Feed monitors vs external MD vendors",
    howZh: "行情监控并对外部行情商",
    targetEn: "Fast kill of broken prices; short freeze duration",
    targetZh: "坏价快速剔除；冻结时长短",
  },
  {
    metricEn: "Uptime / failover",
    metricZh: "可用性 / 故障切换",
    whatEn: "Session loss, sequence gaps, LP outage",
    whatZh: "会话丢失、序号缺口、LP 宕机",
    howEn: "Chaos tests: disconnect, kill primary, reconcile",
    howZh: "混沌测试：断线、砍主源、对账",
    targetEn: "Auto re-route; no silent risk drift",
    targetZh: "自动改道；无静默风险漂移",
  },
];

export const PHASES: PhaseRow[] = [
  {
    phaseEn: "0. Desk due diligence",
    phaseZh: "0. 桌面尽调",
    goalEn: "Kill non-viable counterparties before any lab time",
    goalZh: "在进实验室前淘汰不可行对手方",
    actionsEn: [
      "Legal entity + licence register check",
      "Instrument schedule (machine-readable)",
      "Last-look / order-handling policy in writing",
      "Credit, collateral, close-out terms",
      "Confirm whether Demo/UAT exists and how it differs from production",
    ],
    actionsZh: [
      "法律实体 + 牌照登记核查",
      "机读品种表",
      "书面 last look / 订单处理政策",
      "授信、保证金、平仓条款",
      "确认是否有 Demo/UAT 及其与生产差异",
    ],
  },
  {
    phaseEn: "1. LP Demo / UAT",
    phaseZh: "1. LP Demo / UAT",
    goalEn: "Validate interface and trade workflow (not production liquidity)",
    goalZh: "验证接口与交易流程（不代表生产流动性）",
    actionsEn: [
      "FIX/API connect + sequence recovery from your path",
      "Market-data subscribe / symbol map / digits / contract size",
      "Simulated orders, rejects, partial fills, disconnect/reconnect",
      "Fault handling and drop-copy if offered",
      "Skip or shorten if LP already certified and only a new symbol is added",
    ],
    actionsZh: [
      "自真实路径做 FIX/API 连接与序号恢复",
      "行情订阅 / 品种映射 / 小数位 / 合约规模",
      "模拟下单、拒单、部分成交、断线重连",
      "故障处理与 drop copy（如有）",
      "LP 已认证且仅新增品种时可跳过或缩短",
    ],
  },
  {
    phaseEn: "2. Historical broker backtest",
    phaseZh: "2. 经纪商历史数据回测",
    goalEn: "Score quote quality and anomaly rules offline",
    goalZh: "离线评估报价质量与异常规则",
    actionsEn: [
      "Replay / sample LP ticks for spread, deviation vs mid/benchmark",
      "Jump / freeze / stale-tick anomaly detectors",
      "Volatility regimes and quiet vs event windows",
      "Quote stability scores by session (Asia / London / NY)",
      "Do not treat results as proof of latency, last look or reject behaviour",
    ],
    actionsZh: [
      "回放/采样 LP tick：价差、相对中间价/基准偏离",
      "跳价 / 冻结 / 陈旧 tick 异常检测",
      "波动市况与平静 vs 事件窗口",
      "按时段（亚太/伦敦/纽约）的报价稳定性评分",
      "结果不得当作延迟、Last Look 或拒单的证明",
    ],
  },
  {
    phaseEn: "3. Live quote shadow",
    phaseZh: "3. 真实行情影子测试",
    goalEn: "Compare live quote stability, gaps and latency across LPs",
    goalZh: "比较各 LP 实时报价稳定性、断流与延迟",
    actionsEn: [
      "Subscribe production (or production-like) MD on the new symbol",
      "Measure live latency, gap/dropout rate, freeze duration",
      "Side-by-side LP quote quality for the same product",
      "For already-connected Vantage LPs: reuse the live session — prefer this before new UAT",
      "Gate client visibility until shadow pass criteria are met",
    ],
    actionsZh: [
      "为新品种订阅生产（或准生产）行情",
      "度量实时延迟、断流率、冻结时长",
      "同品种多 LP 并排对比报价质量",
      "对已接入的 Vantage LP：复用现有实盘会话——优先于重新 UAT",
      "影子测试达标前不对客户开放可见报价",
    ],
  },
  {
    phaseEn: "4. Small live fills + go-live",
    phaseZh: "4. 小额实盘 + 上线",
    goalEn: "Prove fill, slippage, last look and hedge cost before scale",
    goalZh: "放量前证明成交、滑点、Last Look 与对冲成本",
    actionsEn: [
      "Controlled small tickets across sessions / sizes with LP cooperation",
      "Capture fill rate, slippage symmetry, last-look rejects, hedge PnL",
      "News / open / thin-session stress windows on the new symbol",
      "Reconcile platform ↔ bridge ↔ LP; enable pre-client quote gates",
      "Monthly best-execution review; re-weight routing after events",
    ],
    actionsZh: [
      "与 LP 协作，跨时段/规模做受控小额成交",
      "记录成交率、滑点对称、last look 拒单、对冲盈亏",
      "新品种覆盖新闻/开盘/清淡时段压力窗口",
      "平台 ↔ 桥 ↔ LP 对账；启用客户可见前报价闸门",
      "月度最佳执行复盘；重大事件后重配路由",
    ],
  },
];

export const SCORECARD_HINTS = {
  titleEn: "Practical scorecard (weight to your book)",
  titleZh: "实务评分卡（按你的账本加权）",
  itemsEn: [
    "Executable cost at client ticket sizes (25–35%)",
    "Stress / news behaviour (15–25%)",
    "Fill & reject quality incl. last look (15–20%)",
    "Latency & tech resilience (10–15%)",
    "Credit / legal / safeguarding (10–15%)",
    "Coverage fit (symbols, sessions, crypto 24/7) (10%)",
    "Commercial total cost of ownership (5–10%)",
  ],
  itemsZh: [
    "客户真实单量下的可成交成本（25–35%）",
    "压力 / 新闻表现（15–25%）",
    "成交与拒单质量（含 last look）（15–20%）",
    "延迟与技术韧性（10–15%）",
    "授信 / 法律 / 资金安全（10–15%）",
    "覆盖契合度（品种、时段、加密 24/7）（10%）",
    "商业综合持有成本（5–10%）",
  ],
};

export const GUIDE_SOURCES: { title: string; url: string }[] = [
  {
    title: "Ripple Liquidity Hub docs — sandbox / UAT vs production behaviour",
    url: "https://docs.liquidity.ripple.com/",
  },
  {
    title: "Equidity — How to Select Liquidity Providers for CFDs",
    url: "https://equidity.com/blog/how-to-select-liquidity-providers",
  },
  {
    title: "Luramic — How to Choose a Liquidity Provider for Your Brokerage",
    url: "https://www.luramic.com/articles/2026/how-to-choose-liquidity-provider",
  },
  {
    title: "AMTS — Pre-Deployment Testing for Single vs Multiple LPs",
    url: "https://amts.solutions/en/articles/essential-pre-deployment-testing-for-single-vs-multiple-liquidity-providers/",
  },
  {
    title: "Brokerage Atlas — LP procurement evaluation toolkit (demo + integration tests)",
    url: "https://brokerageatlas.com/dispatches/lp-procurement-evaluation-toolkit-phase-4-2026/",
  },
  {
    title: "FxTrusts — How to evaluate a liquidity provider (RFP / PoC checklist)",
    url: "https://fxtrusts.com/solutions/liquidity",
  },
  {
    title: "Industry CFD execution-quality monitoring practices (price, speed, depth, freeze, slippage symmetry)",
    url: "https://cloud.xm-cdn.com/static/pdf/System-PDFs/XM-Summary-Statement-2022.pdf",
  },
];
