/** Simple LP Scanner build roadmap + cross-department asks. */

export type RoadmapPhase = {
  id: string;
  status: "now" | "near" | "next" | "later";
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  itemsEn: string[];
  itemsZh: string[];
};

export type DeptNeed = {
  id: string;
  deptEn: string;
  deptZh: string;
  ownsEn: string;
  ownsZh: string;
  needsFromUsEn: string;
  needsFromUsZh: string;
  blocksEn: string;
  blocksZh: string;
};

export const ROADMAP_INTRO = {
  titleEn: "Build roadmap & who must join",
  titleZh: "开发路线图 · 各部门配合点",
  leadEn:
    "Short plan from today’s public-proxy scanner to desk-grade LP quality. Each phase names the work and which teams must show up.",
  leadZh:
    "从当前「公开代理扫描」走到可上台面的 LP 质量体系。每阶段只写做什么、谁必须配合——尽量短。",
};

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "now",
    status: "now",
    titleEn: "Now — live on the desk tool",
    titleZh: "现在 — 工具已可用",
    summaryEn: "Scanner, LP repo, How-to-Use, quality research with honest gaps.",
    summaryZh: "扫描、LP 仓库、如何使用、质量研究（缺口如实标注）。",
    itemsEn: [
      "Product / LP scan + optional filters",
      "Public quote APIs + product-specific URLs",
      "Priority LP / quoting-mode advice",
      "EN · 简中 · 繁中 UI",
    ],
    itemsZh: [
      "品种 / LP 扫描 + 可选筛选",
      "公开报价 API + 本商品 URL",
      "优先 LP / 报价模式建议",
      "EN · 简中 · 繁中 界面",
    ],
  },
  {
    id: "near",
    status: "near",
    titleEn: "Near — plug in real desk inputs",
    titleZh: "近期 — 接上真实台面输入",
    summaryEn: "Replace proxies where the desk already has access.",
    summaryZh: "凡台面已有权限的地方，尽快替换代理数据。",
    itemsEn: [
      "LP Demo / UAT quote + order path per shortlisted LP",
      "Fee schedule & BD contacts filed per LP",
      "Reject / last-look policy captured in writing",
      "Product playbook: which flow → which test mode",
    ],
    itemsZh: [
      "短名单 LP 的 Demo / UAT 报价与下单通路",
      "每家 LP 费用表与商务联系人归档",
      "书面 Last Look / 拒单政策入库",
      "品种玩法：何种流量 → 用哪套测法",
    ],
  },
  {
    id: "next",
    status: "next",
    titleEn: "Next — prove fills, not just books",
    titleZh: "下一步 — 证明成交，不只证明盘口",
    summaryEn: "Live shadow + small real tickets close the quality call.",
    summaryZh: "实时影子 + 小额实盘，才能下质量结论。",
    itemsEn: [
      "Production MD shadow vs LP books (stability / gaps / latency)",
      "Drop-copy reject codes + fill ratio samples",
      "Stress / news-window runbook with named owners",
      "Credit + legal gate before size-up",
    ],
    itemsZh: [
      "生产行情影子对比 LP 盘口（稳定 / 断流 / 延迟）",
      "Drop-copy 拒单码 + 成交比样本",
      "压力 / 新闻窗剧本与负责人",
      "放量前完成授信 + 法务门禁",
    ],
  },
  {
    id: "later",
    status: "later",
    titleEn: "Later — always-on best execution",
    titleZh: "更后 — 持续最佳执行",
    summaryEn: "Scanner becomes the operating layer, not a one-off study.",
    summaryZh: "扫描器变成日常作业层，而不是一次性调研。",
    itemsEn: [
      "Scheduled TCA / scorecard refresh per product",
      "Multi-LP routing weights tied to live bands",
      "Incident loop: outage → LP card → desk alert",
      "New-symbol checklist auto-starts the eight-step guide",
    ],
    itemsZh: [
      "按品种定时刷新 TCA / 评分卡",
      "多 LP 路由权重挂钩实时分档",
      "事故闭环：中断 → LP 卡 → 台面告警",
      "新品种清单自动拉起八步方法论",
    ],
  },
];

export const DEPT_NEEDS: DeptNeed[] = [
  {
    id: "desk",
    deptEn: "Trading / Desk",
    deptZh: "交易台 / 产品",
    ownsEn: "Flow model, product priority, shortlist pass/hold/kill",
    ownsZh: "流量模型、品种优先级、短名单通过 / 观望 / 放弃",
    needsFromUsEn: "Ranked LPs, quoting-mode draft, gap list",
    needsFromUsZh: "排序结果、报价模式草案、数据缺口清单",
    blocksEn: "Without a flow model, scores stay generic",
    blocksZh: "没有流量模型，分数只是泛泛排序",
  },
  {
    id: "quant",
    deptEn: "Quant / TCA",
    deptZh: "量化 / TCA",
    ownsEn: "Fill, slippage, reject definitions & sample windows",
    ownsZh: "成交、滑点、拒单定义与取样窗口",
    needsFromUsEn: "Metric dictionary + empty-gap markers",
    needsFromUsZh: "指标词典 + 无数据占位说明",
    blocksEn: "Live quality call blocked until samples exist",
    blocksZh: "无实盘样本就无法下质量定论",
  },
  {
    id: "tech",
    deptEn: "Technology / Connectivity",
    deptZh: "技术 / 连通",
    ownsEn: "FIX/API sessions, UAT, probes, observability",
    ownsZh: "FIX/API 会话、UAT、探测与可观测性",
    needsFromUsEn: "Per-LP integration cards & API gate status",
    needsFromUsZh: "每家接入卡 + API 门禁状态",
    blocksEn: "No session → no shadow / no reject telemetry",
    blocksZh: "没有会话就没有影子盘与拒单遥测",
  },
  {
    id: "credit",
    deptEn: "Credit / Risk",
    deptZh: "授信 / 风控",
    ownsEn: "Limits, collateral, kill-switch rules",
    ownsZh: "额度、担保、熔断规则",
    needsFromUsEn: "Counterparty tags + readiness band",
    needsFromUsZh: "对手方标签 + 就绪度分档",
    blocksEn: "Size-up waits on credit even if quotes look fine",
    blocksZh: "报价再好，没授信也不能放量",
  },
  {
    id: "legal",
    deptEn: "Legal / Compliance",
    deptZh: "法务 / 合规",
    ownsEn: "Licence check, MSA / terms, marketing claims",
    ownsZh: "牌照核查、主协议条款、对外表述",
    needsFromUsEn: "Regulation field + public source links",
    needsFromUsZh: "监管字段 + 公开来源链接",
    blocksEn: "Cannot treat repo tags as legal opinion",
    blocksZh: "仓库标签不能当法律意见",
  },
  {
    id: "bd",
    deptEn: "BD / LP sales",
    deptZh: "商务 / LP 销售",
    ownsEn: "Fee schedule, volume tiers, escalation contacts",
    ownsZh: "费率表、量级档位、升级联系人",
    needsFromUsEn: "Which LPs need commercial follow-up first",
    needsFromUsZh: "哪些 LP 应优先商务跟进",
    blocksEn: "Cost / BD blanks stay “unconfirmed” in the report",
    blocksZh: "费用 / 商务空白会一直显示「待确认」",
  },
  {
    id: "ops",
    deptEn: "Ops / Production",
    deptZh: "运营 / 生产",
    ownsEn: "Go-live checklist, holiday calendar, incident owners",
    ownsZh: "上线清单、假日日历、事故负责人",
    needsFromUsEn: "Open / closed hours + stress runbook hooks",
    needsFromUsZh: "开市 / 休市说明 + 压力剧本挂点",
    blocksEn: "Weekend / holiday surprises without Ops calendar",
    blocksZh: "没有运营日历，周末/假日容易踩坑",
  },
];
