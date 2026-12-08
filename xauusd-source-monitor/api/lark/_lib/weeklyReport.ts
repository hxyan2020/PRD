/**
 * Weekly ops digest for Yan Haixiang — events handled + recommendations.
 * Window: last 7 days ending at `now`, labeled in Asia/Shanghai (东八区).
 * Recommendation lines are tickable; accepts go to weeklyOptAccept durable log.
 */
import { atOpenIdMarkdown } from './client.js'
import { sanitizeIncidentTitle } from './parse.js'
import { countRiskVerdicts, riskVerdictEmoji, riskVerdictLabel, type RiskVerdictCounts } from './riskVerdict.js'
import type { IncidentRecord, Lang, RiskVerdict } from './types.js'
import { weeklyOptRecId, type WeeklyOptAcceptEntry } from './weeklyOptAccept.js'

export type WeeklyRecommendationItem = {
  id: string
  text: string
}

export type WeeklyWindow = {
  sinceMs: number
  untilMs: number
  label: string
  weekKey: string
}

function shanghaiParts(ms: number): { y: number; m: number; d: number; weekday: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(new Date(ms))
  const get = (t: string) => parts.find((p) => p.type === t)?.value || ''
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  }
  return {
    y: Number(get('year')),
    m: Number(get('month')),
    d: Number(get('day')),
    weekday: weekdayMap[get('weekday')] ?? 0,
  }
}

function shanghaiDayKey(ms: number): string {
  const { y, m, d } = shanghaiParts(ms)
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

/** ISO-like week key in Asia/Shanghai (YYYY-Www) for dedupe. */
export function shanghaiWeekKey(ms = Date.now()): string {
  const { y, m, d, weekday } = shanghaiParts(ms)
  // Thursday-based ISO week approx in local calendar date
  const utc = Date.UTC(y, m - 1, d)
  const dayNum = weekday === 0 ? 7 : weekday
  const thursday = new Date(utc + (4 - dayNum) * 86_400_000)
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1)
  const week = Math.ceil(((thursday.getTime() - yearStart) / 86_400_000 + 1) / 7)
  return `${thursday.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

/** Rolling 7-day window ending at `now` (东八区 labels). */
export function weeklyWindow(now = Date.now()): WeeklyWindow {
  const untilMs = now
  const sinceMs = now - 7 * 86_400_000
  const label = `${shanghaiDayKey(sinceMs)} → ${shanghaiDayKey(untilMs)}（东八区）`
  return { sinceMs, untilMs, label, weekKey: shanghaiWeekKey(now) }
}

function severityBucket(sev: string): string {
  const s = (sev || '').toUpperCase()
  if (s.includes('P0')) return 'P0'
  if (s.includes('P1')) return 'P1'
  if (s.includes('P2')) return 'P2'
  if (s.includes('P3')) return 'P3'
  return '其他'
}

function dedupeLines(lines: string[], max = 12): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of lines) {
    const t = raw.replace(/\s+/g, ' ').trim()
    if (!t) continue
    const key = t.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(t)
    if (out.length >= max) break
  }
  return out
}

/** Drop investigation-path chatter that is not a real ops optimisation. */
function looksLikeGenericProbeStep(text: string): boolean {
  const t = text.replace(/\s+/g, ' ').trim()
  if (!t || t.length < 8) return true
  // Pure skill navigation / “open desk” noise
  if (/^(打开|打開|查看|前往|点击|點擊).{0,12}(复盘|複盤|看板|桌面|技能|知识库|知識庫)/i.test(t)) return true
  if (/仅作记录|僅作記錄|无需操作|無需操作|继续观察|繼續觀察$/i.test(t) && t.length < 24) {
    return true
  }
  // Runbook / escalate boilerplate — not a product optimisation
  if (/决策分支|決策分支|需审批|需審批|联系\s*@|聯繫\s*@|Runbook|立即通知\s*RC|通知\s*RC/i.test(t)) {
    return true
  }
  if (/^(读|讀|核对|核對|查看|打开|打開|前往).{0,20}(Lark|后管|後管|前端)/i.test(t) && t.length < 40) {
    return true
  }
  // LLM / report fluff
  if (/Sure!|revised investigation report|Based on Conversat|排查过程报告|Investigation Report/i.test(t)) {
    return true
  }
  return false
}

/** True when text looks like a real threshold/routing/weight change — not a probe step. */
function looksLikeConcreteOptimisation(text: string): boolean {
  const t = text.replace(/\s+/g, ' ').trim()
  if (!t || looksLikeGenericProbeStep(t)) return false
  return /(阈值|閾值|threshold|权重|權重|weight|降频|降頻|放宽|放寬|收紧|收緊|切换|切換|限流|冷却|冷卻|clamp|基础费率|基礎費率|路由|备用源|備用源|回测|回測|backtest|参数|參數)/i.test(
    t,
  )
}

/** Strip LLM greeting / report-draft pollution from problem text. */
function scrubProblemNoise(text: string): string {
  let t = String(text || '').replace(/\s+/g, ' ').trim()
  t = t.replace(
    /^(Sure[!！]?\s*)?(Here'?s|Here is).{0,80}(report|instructions?)[:：]?\s*/i,
    '',
  )
  t = t.replace(/^📋\s*(Investigation Report|排查过程报告|排查報告)[^\n]*[:：]?\s*/i, '')
  t = t.replace(/Based on Conversat\w*[^\n]*/gi, '')
  t = t.replace(/已摄入事实[／/]证据[：:]\s*\d+\s*[·•]?\s*/gi, '')
  t = t.replace(/命中\s*Skill[：:]\s*/gi, '')
  t = t.replace(/📩\s*用户告警[／/]截图[／/]转发[^\n]*/gi, '')
  return t.replace(/\s+/g, ' ').trim()
}

/**
 * Short real problem for an opt line — alert/title signal only.
 * Returns '' when we cannot state a concrete problem (skip the item).
 */
function compactProblem(inc: IncidentRecord): string {
  const title = sanitizeIncidentTitle(inc.title).replace(/\s+/g, ' ').trim()
  // Prefer bracketed alert name from title
  const tagged = title.match(/【\s*([^】]{2,40})\s*】/)
  if (tagged?.[1] && !/排查\s*@|未命名|Untitled/i.test(tagged[1])) {
    return tagged[1].replace(/\s+/g, ' ').trim().slice(0, 40)
  }
  // First fact line that looks like an alert paste
  for (const raw of inc.facts || []) {
    const line = scrubProblemNoise(String(raw || '').split('\n')[0] || '')
    if (!line || line.length < 6) continue
    if (/Sure!|Investigation Report|排查过程报告|值班人员已完成|Operator marked/i.test(line)) {
      continue
    }
    const factTag =
      line.match(/【\s*([^】]{2,40})\s*】/) ||
      line.match(/(?:告警|预警|預警|监控|監控)\s*[：:]\s*([^\n]{2,40})/)
    if (factTag?.[1]) return factTag[1].replace(/\s+/g, ' ').trim().slice(0, 40)
    if (/告警|预警|預警|监控|監控|Mark|Index|Funding|深度|价差|價差|bps/i.test(line)) {
      return line.slice(0, 48)
    }
  }
  const summary = scrubProblemNoise(inc.summary || '')
  if (
    summary.length >= 8 &&
    !/Sure!|Investigation Report|排查过程报告|已摄入事实|命中 Skill/i.test(summary) &&
    /告警|预警|預警|偏差|超阈|超閾|断流|斷流|拒单|拒單|Funding|Mark|Index|深度|价差|價差/i.test(
      summary,
    )
  ) {
    return summary.slice(0, 48)
  }
  if (title && !/排查\s*@|未命名|Untitled/i.test(title)) {
    return title.replace(/^【|】$/g, '').slice(0, 40)
  }
  return ''
}

/**
 * Concrete opt only when the case clearly points at a trading/ops lever.
 * Returns '' when we should not invent advice (caller must skip the item).
 */
function deriveConcreteAdvice(inc: IncidentRecord, hans: boolean): string {
  const blob = `${inc.title}\n${inc.summary}\n${(inc.facts || []).slice(0, 3).join('\n')}\n${(inc.skills || []).join(' ')}`
  // No-risk / unclear with no concrete lever → skip
  if (inc.riskVerdict === 'no_risk' && !/(阈值|閾值|权重|權重|Funding|深度|价差|價差|拒单|拒單)/i.test(blob)) {
    return ''
  }
  if (/Mark\s*vs\s*Index|指数源|指數源|IDX-|无有效源|無有效源|源变更|源變更/i.test(blob)) {
    return hans
      ? '复核被剔除 Index 源与权重；必要时临时放宽 Mark–Index 阈值或降频，源恢复后回放偏差 K 线'
      : 'Review excluded Index source/weight; temporarily widen Mark–Index threshold or slow aggregation if needed, then replay bars after recovery'
  }
  if (/Funding|资金费率|資金費率|Premium|Clamp/i.test(blob)) {
    return hans
      ? '对照友商同周期 Funding／Premium 与 clamp；超阈档人工复核后再改基础费率'
      : 'Diff peer Funding/Premium/clamp; manually review breached buckets before changing the base rate'
  }
  if (/深度|档位|檔位|盘口|盤口|Bid|Ask|Spread|价差|價差/i.test(blob)) {
    return hans
      ? '按合约＋方向复核阈值／窗口，对比主备 LP；必要时收紧该合约档位或价差阈值并做短窗回测'
      : 'Re-check contract+side threshold/window vs LP quotes; tighten depth/spread threshold with a short backtest if needed'
  }
  if (/LP|接仓|路由|拒单|拒單/i.test(blob)) {
    return hans
      ? '限流或切换主 LP，核对备用延迟／拒单码与白名单后观察接仓成功率'
      : 'Throttle or fail over primary LP; verify backup latency/rejects/allowlist, then watch fill success'
  }
  if (/Kitco|现货|現貨|断流|斷流|源健康/i.test(blob)) {
    return hans
      ? '临时降低该现货锚点权重；恢复后回放断流窗，评估备用源或告警冷却'
      : 'Temporarily lower that spot-anchor weight; after recovery, replay the outage window and decide on backup feed or alert cooldown'
  }
  // No clear lever → do not invent
  return ''
}

/**
 * Opt lines only when both a real problem and a concrete suggestion exist.
 * Skip the item entirely otherwise (no filler).
 */
export function buildTradingOptimisations(
  incidents: IncidentRecord[],
  lang: Lang = 'zh-Hans',
  max = 8,
): string[] {
  const hans = lang === 'zh-Hans' || lang === 'zh-Hant'
  const out: string[] = []
  const seen = new Set<string>()

  for (const inc of incidents) {
    if (out.length >= max) break
    // Flatten leading 【tag】title → "tag · title" so we never emit 【【…】】
    let title = sanitizeIncidentTitle(inc.title).trim()
    const tagged = title.match(/^【([^】]+)】\s*(.*)$/)
    if (tagged) {
      const rest = tagged[2].replace(/^[·•.\-\s]+/, '').trim()
      title = `${tagged[1]}${rest ? ` · ${rest}` : ''}`
    }
    title = title.replace(/\s+/g, ' ').slice(0, 36)
    if (!title || /排查\s*@/i.test(title)) continue

    const problem = compactProblem(inc)
    if (!problem) continue

    const stored = dedupeLines(
      (inc.recommendations || []).filter((r) => looksLikeConcreteOptimisation(r)),
      2,
    )
    const advice =
      stored.length > 0
        ? stored.map((r) => r.replace(/\s+/g, ' ').trim().slice(0, 80)).join('；')
        : deriveConcreteAdvice(inc, hans)
    if (!advice) continue

    const line = hans
      ? `【${title}】问题：${problem} → 建议：${advice}`
      : `【${title}】Issue: ${problem} → Action: ${advice}`
    const key = line.toLowerCase().slice(0, 96)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(line.slice(0, 220))
  }
  return out
}

export type WeeklyReportPayload = {
  window: WeeklyWindow
  incidents: IncidentRecord[]
  open: number
  archived: number
  bySeverity: Record<string, number>
  byRiskVerdict: RiskVerdictCounts
  topSkills: { id: string; count: number }[]
  recommendations: string[]
  /** Same lines as recommendations, with stable ids for accept ticks. */
  recommendationItems: WeeklyRecommendationItem[]
  markdown: string
  empty: boolean
}

/**
 * Synthetic week of incidents for DEMO cards (not persisted).
 * Covers Mark/Index, Funding, LP, and source-drop style desk scenarios.
 */
export function virtualWeeklyIncidents(now = Date.now()): IncidentRecord[] {
  const day = 86_400_000
  const mk = (
    i: number,
    args: {
      title: string
      severity: string
      skills: string[]
      summary: string
      recommendations: string[]
      status: 'open' | 'archived'
      daysAgo: number
      riskVerdict: RiskVerdict
    },
  ): IncidentRecord => {
    const t = now - args.daysAgo * day - i * 3_600_000
    return {
      id: `demo_wk_${i}`,
      chatId: 'demo_chat',
      openId: 'demo_user',
      title: args.title,
      facts: [args.summary],
      severity: args.severity,
      skills: args.skills,
      knowledge: [],
      summary: args.summary,
      recommendations: args.recommendations,
      riskVerdict: args.riskVerdict,
      riskVerdictAt: t + 40 * 60_000,
      riskVerdictBy: 'demo',
      status: args.status,
      createdAt: t,
      updatedAt: t + 45 * 60_000,
      lang: 'zh-Hans',
    }
  }

  return [
    mk(1, {
      title: 'Mark vs Index 偏离 48bps · IDX-01 被剔除',
      severity: 'P0',
      skills: ['L1-15', 'L1-13', 'L2-A'],
      summary:
        '指数源 IDX-01 超时后仅剩单一有效源；Mark 相对 Index 跳至 48bps，触发无有效源告警。',
      recommendations: [
        '核对剩余 Index 成分与权重，确认 IDX-01 剔除是否符合熔断规则',
        '与行情／风控确认是否临时下调整合阈值直至源恢复',
      ],
      status: 'archived',
      daysAgo: 1,
      riskVerdict: 'at_risk',
    }),
    mk(2, {
      title: '外部 Funding 偏差超阈 · XAU-USDT-SWAP',
      severity: 'P1',
      skills: ['L1-16', 'L1-17', 'L2-B'],
      summary:
        '平台 Funding 与 OKX／Bybit 同周期差值连续 3 档超阈；Average Premium Index 同步偏高。',
      recommendations: [
        '比对友商结算周期与基础费率参数',
        '确认是否需人工复核 Premium／Clamp 配置',
      ],
      status: 'archived',
      daysAgo: 2,
      riskVerdict: 'at_risk',
    }),
    mk(3, {
      title: 'LP 接仓失败重试堆积',
      severity: 'P1',
      skills: ['L1-24', 'L1-25', 'L2-E'],
      summary: '主 LP 通道超时，备用路由接仓成功率降至 72%；风控队列出现积压告警。',
      recommendations: [
        '切换／限流主 LP，观察备用通道延迟与拒单率',
        '核对 API key／IP 白名单与错误码分布',
      ],
      status: 'open',
      daysAgo: 3,
      riskVerdict: 'unclear',
    }),
    mk(4, {
      title: '现货源短时断流 · Kitco／金 API',
      severity: 'P2',
      skills: ['L1-08', 'L1-09'],
      summary: '现货锚点连续 2 分钟无心跳；永续 Index 仍由交易所源支撑，未触发强平异常。',
      recommendations: ['观察源恢复后健康分是否回升', '必要时临时降低现货锚点权重'],
      status: 'archived',
      daysAgo: 4,
      riskVerdict: 'no_risk',
    }),
    mk(5, {
      title: 'ADL 预警演练 · 模拟高杠杆拥挤',
      severity: 'P2',
      skills: ['L1-04', 'L1-05'],
      summary: '演练场景：名义敞口集中度升高，ADL 队列进入观察档（未实盘触发）。',
      recommendations: ['保留演练日志供周五复盘', '核对 ADL 阈值与通知模板'],
      status: 'archived',
      daysAgo: 5,
      riskVerdict: 'no_risk',
    }),
  ]
}

/** DEMO weekly digest: virtual incidents + orange 【DEMO】 framing. */
export function buildWeeklyDemoReport(
  now = Date.now(),
  lang: Lang = 'zh-Hans',
  adminOpenId?: string,
): WeeklyReportPayload {
  const report = buildWeeklyReport(virtualWeeklyIncidents(now), now, lang, adminOpenId)
  const intro = [
    '🧪 **【DEMO】每周复盘**（虚拟样例数据 · 非正式周报）',
    '',
    '以下为近 7 日值班／排查汇总**样式演练**；正式版每周五 16:00 推送给值班。',
    '',
  ].join('\n')
  const markdown = `${intro}${report.markdown}`
  return { ...report, markdown, empty: false }
}

/** Build zh-Hans weekly digest (primary audience: Yan Haixiang). */
export function buildWeeklyReport(
  incidents: IncidentRecord[],
  now = Date.now(),
  lang: Lang = 'zh-Hans',
  adminOpenId?: string,
): WeeklyReportPayload {
  const window = weeklyWindow(now)
  const weekIncidents = incidents
    .filter((r) => Math.max(r.createdAt, r.updatedAt) >= window.sinceMs)
    .sort((a, b) => b.updatedAt - a.updatedAt)

  const open = weekIncidents.filter((r) => r.status === 'open').length
  const archived = weekIncidents.filter((r) => r.status === 'archived').length
  const bySeverity: Record<string, number> = { P0: 0, P1: 0, P2: 0, P3: 0, 其他: 0 }
  const byRiskVerdict = countRiskVerdicts(weekIncidents)
  const skillCount = new Map<string, number>()

  for (const inc of weekIncidents) {
    bySeverity[severityBucket(inc.severity)] = (bySeverity[severityBucket(inc.severity)] || 0) + 1
    for (const s of inc.skills || []) {
      skillCount.set(s, (skillCount.get(s) || 0) + 1)
    }
  }

  const topSkills = [...skillCount.entries()]
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
  // One concrete trading opt per weekly problem — not a flat dump of generic next-steps.
  const recommendations = buildTradingOptimisations(weekIncidents, lang, 8)
  const recommendationItems: WeeklyRecommendationItem[] = recommendations.map((text) => ({
    id: weeklyOptRecId(text),
    text,
  }))

  const markdown = formatWeeklyMarkdown({
    lang,
    window,
    incidents: weekIncidents,
    open,
    archived,
    bySeverity,
    byRiskVerdict,
    topSkills,
    recommendations,
    adminOpenId,
  })

  return {
    window,
    incidents: weekIncidents,
    open,
    archived,
    bySeverity,
    byRiskVerdict,
    topSkills,
    recommendations,
    recommendationItems,
    markdown,
    empty: weekIncidents.length === 0,
  }
}

/** Prefer the person who judged / owned the case — never default to Yan. */
export function weeklyInvestigatorOpenId(inc: IncidentRecord): string {
  const by = String(inc.riskVerdictBy || '').trim()
  // riskVerdictBy may be `ou_…:auto_exit` from mid-exit archive.
  const fromVerdict = by.split(':')[0]?.trim() || ''
  if (fromVerdict.startsWith('ou_')) return fromVerdict
  const oid = String(inc.openId || '').trim()
  if (oid.startsWith('ou_') && oid !== '__group__') return oid
  return ''
}

function formatWeeklyMarkdown(args: {
  lang: Lang
  window: WeeklyWindow
  incidents: IncidentRecord[]
  open: number
  archived: number
  bySeverity: Record<string, number>
  byRiskVerdict: RiskVerdictCounts
  topSkills: { id: string; count: number }[]
  recommendations: string[]
  adminOpenId?: string
}): string {
  const hans = args.lang === 'zh-Hans' || args.lang === 'zh-Hant'
  const total = args.incidents.length
  const atAdmin = atOpenIdMarkdown(args.adminOpenId, '**@Yan Haixiang**')
  const sevLine = ['P0', 'P1', 'P2', 'P3', '其他']
    .filter((k) => (args.bySeverity[k] || 0) > 0)
    .map((k) => `**${k}** ${args.bySeverity[k]}`)
    .join(' · ')
  const rv = args.byRiskVerdict
  const riskLine = hans
    ? `🔴有风险 **${rv.at_risk}** · 🟢无风险 **${rv.no_risk}** · 🟡尚不明确 **${rv.unclear}** · ⚪未判定 **${rv.unset}**`
    : `🔴 at risk **${rv.at_risk}** · 🟢 no risk **${rv.no_risk}** · 🟡 unclear **${rv.unclear}** · ⚪ unset **${rv.unset}**`

  const skillLine = args.topSkills.length
    ? args.topSkills.map((s) => `**${s.id}**×${s.count}`).join(' · ')
    : hans
      ? '无'
      : 'none'

  // 无风险：keep the overview count only — do not list report details in 本周事件.
  const detailedIncidents = args.incidents.filter((inc) => inc.riskVerdict !== 'no_risk')
  const noRiskCount = rv.no_risk
  const noRiskNote =
    noRiskCount > 0
      ? hans
        ? `🟢 **无风险 ${noRiskCount} 件**（仅计入概览统计，不展示报告细节）`
        : `🟢 **${noRiskCount} no-risk** (counted in overview only; details omitted)`
      : ''
  const eventLines =
    total === 0
      ? [
          hans
            ? '_本周暂无已记录排查事件（若本周确有会话，请以复盘为准）。_'
            : '_No recorded investigations this week (check desk review if sessions happened)._',
        ]
      : [
          ...(noRiskNote ? [noRiskNote] : []),
          ...detailedIncidents.slice(0, 15).map((inc, i) => {
            const when = new Date(inc.updatedAt).toLocaleString(hans ? 'zh-CN' : 'en-SG', {
              timeZone: 'Asia/Shanghai',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            })
            const status = hans
              ? inc.status === 'open'
                ? '进行中'
                : '已归档'
              : inc.status
            const verdict = `${riskVerdictEmoji(inc.riskVerdict)} ${riskVerdictLabel(inc.riskVerdict, args.lang)}`
            const title = sanitizeIncidentTitle(inc.title).slice(0, 64)
            // @ the investigator for this case — not the weekly recipient (Yan).
            const ownerId = weeklyInvestigatorOpenId(inc)
            const atOwner = ownerId ? atOpenIdMarkdown(ownerId, '') : ''
            const titleLine = atOwner
              ? `${i + 1}. **${title}** · ${atOwner}`
              : `${i + 1}. **${title}**`
            return [
              titleLine,
              hans
                ? `• **严重度：** **${inc.severity}** · **状态：** ${status} · **判定：** ${verdict} · 🕒 ${when} CST`
                : `• **Severity:** **${inc.severity}** · **Status:** ${status} · **Verdict:** ${verdict} · 🕒 ${when} CST`,
              inc.skills?.length ? `• **Skills：** ${inc.skills.slice(0, 4).join(', ')}` : null,
              `• ${inc.summary.replace(/\s+/g, ' ').trim().slice(0, 160)}`,
            ]
              .filter(Boolean)
              .join('\n')
          }),
        ]

  // Only emit 优化项 when we have real suggestions — never a filler empty section.
  const optBlock =
    args.recommendations.length === 0
      ? []
      : hans
        ? [
            '',
            '🛠️ **优化项**',
            '',
            ...args.recommendations.map((r, i) => `${i + 1}. ${r.slice(0, 220)}`),
          ]
        : [
            '',
            '🛠️ **Optimisations**',
            '',
            ...args.recommendations.map((r, i) => `${i + 1}. ${r.slice(0, 220)}`),
          ]

  if (hans) {
    return [
      '📊 **V Exchange Risk Copilot · 周报**',
      '',
      `• **周期：** ${args.window.label}`,
      `• **收件人：** ${atAdmin}`,
      '',
      '📈 **本周概览**',
      '',
      `• **处理事件：** **${total}**（进行中 **${args.open}** / 已归档 **${args.archived}**）`,
      `• **最终判定：** ${riskLine}`,
      `• **严重度分布：** ${sevLine || '无'}`,
      `• **高频 Skills：** ${skillLine}`,
      '',
      '📋 **本周事件**',
      '',
      // Blank line between events for mobile readability
      eventLines.join('\n\n'),
      ...optBlock,
      '',
      '🔗 **复盘：** https://vex-llm-proxy.vercel.app/#/reports',
      '',
      '_自动推送：每周五 16:00（东八区）。也可发送 **weekly** / **周报** 立即查看。_',
    ].join('\n')
  }

  return [
    '📊 **V Exchange Risk Copilot · Weekly report**',
    '',
    `• **Window:** ${args.window.label}`,
    `• **To:** ${atAdmin}`,
    '',
    '📈 **Overview**',
    '',
    `• **Events:** **${total}** (open **${args.open}** / archived **${args.archived}**)`,
    `• **Risk verdicts:** ${riskLine}`,
    `• **Severity:** ${sevLine || 'none'}`,
    `• **Top skills:** ${skillLine}`,
    '',
    '📋 **Events this week**',
    '',
    eventLines.join('\n\n'),
    ...optBlock,
    '',
    '🔗 **Review:** https://vex-llm-proxy.vercel.app/#/reports',
    '',
    '_Auto-push: Fridays 16:00 Asia/Shanghai. Or send **weekly** anytime._',
  ].join('\n')
}

/**
 * Select/accept button label: `☐/☑/✓ N. 报告名`.
 * Only index + report name so users can match the numbered 优化项 above.
 */
export function weeklyOptAcceptButtonLabel(
  index: number,
  text: string,
  doneOrState: boolean | 'open' | 'selected' | 'done' = false,
  max = 40,
): string {
  const state: 'open' | 'selected' | 'done' =
    doneOrState === true || doneOrState === 'done'
      ? 'done'
      : doneOrState === 'selected'
        ? 'selected'
        : 'open'
  const raw = String(text || '').replace(/\s+/g, ' ').trim()
  const bracket = raw.match(/【\s*([^】]{1,64})\s*】/)
  let name = (bracket?.[1] || raw.split(/问题：|Issue:/)[0] || raw)
    .replace(/\s+/g, ' ')
    .trim()
  // Drop trailing investigation date if present on the report title
  name = name.replace(/\s*·\s*\d{4}-\d{2}-\d{2}\s*$/, '').trim() || '优化项'
  const mark = state === 'done' ? '✓' : state === 'selected' ? '☑' : '☐'
  const prefix = `${mark} ${index}.`
  const room = Math.max(4, max - [...prefix].length - 1)
  if ([...name].length > room) name = `${[...name].slice(0, room - 1).join('')}…`
  return `${prefix} ${name}`
}

/**
 * Weekly digest card. When `report` is passed, each optimisation is a
 * multi-select toggle (☐/☑); batch accept / accept-all sit under the list.
 */
export function weeklyReportCard(
  markdownOrReport: string | WeeklyReportPayload,
  emptyOrOpts?:
    | boolean
    | {
        empty?: boolean
        lang?: Lang
        acceptedRecIds?: Iterable<string>
        selectedRecIds?: Iterable<string>
      },
): Record<string, unknown> {
  const report =
    typeof markdownOrReport === 'string' ? null : (markdownOrReport as WeeklyReportPayload)
  const markdown = report ? report.markdown : String(markdownOrReport)
  const opts =
    typeof emptyOrOpts === 'boolean'
      ? { empty: emptyOrOpts }
      : emptyOrOpts || {}
  const empty = report ? report.empty : Boolean(opts.empty)
  const lang: Lang = opts.lang || 'zh-Hans'
  const hans = lang === 'zh-Hans' || lang === 'zh-Hant'
  const accepted = new Set(
    [...(opts.acceptedRecIds || [])].map((x) => String(x || '').trim()).filter(Boolean),
  )
  const selected = new Set(
    [...(opts.selectedRecIds || [])].map((x) => String(x || '').trim()).filter(Boolean),
  )
  const items = report?.recommendationItems || []
  const weekKey = report?.window.weekKey || ''
  const pending = items.filter((it) => !accepted.has(it.id))
  const selectedPending = pending.filter((it) => selected.has(it.id))
  const selectedCount = selectedPending.length

  const elements: Record<string, unknown>[] = [
    { tag: 'div', text: { tag: 'lark_md', content: markdown } },
  ]

  if (items.length > 0) {
    elements.push({ tag: 'hr' })
    elements.push({
      tag: 'div',
      text: {
        tag: 'lark_md',
        content: hans
          ? `☑️ **先勾选多项，再点「采纳已选」**（☐ 未选 · ☑ 已选 · ✓ 已采纳；已选 **${selectedCount}** 项）\n_也可点「全部采纳」一次写入未采纳项；发 **采纳日志** 查看记录_`
          : `☑️ **Select items, then tap Accept selected** (☐ open · ☑ selected · ✓ done; **${selectedCount}** selected)\n_Or **Accept all** pending; send **accepted opts** for the log_`,
      },
    })
    items.slice(0, 12).forEach((item, i) => {
      const done = accepted.has(item.id)
      const isSelected = !done && selected.has(item.id)
      const label = weeklyOptAcceptButtonLabel(
        i + 1,
        item.text,
        done ? 'done' : isSelected ? 'selected' : 'open',
      )
      elements.push({
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: { tag: 'plain_text', content: label },
            type: done ? 'default' : isSelected ? 'primary' : 'default',
            value: done
              ? {
                  action: 'weekly_opt_toggle',
                  weekKey,
                  recId: item.id,
                  text: item.text.slice(0, 400),
                  lang,
                  done: true,
                }
              : {
                  action: 'weekly_opt_toggle',
                  weekKey,
                  recId: item.id,
                  text: item.text.slice(0, 400),
                  lang,
                },
          },
        ],
      })
    })
    elements.push({
      tag: 'action',
      actions: [
        {
          tag: 'button',
          text: {
            tag: 'plain_text',
            content: hans
              ? `采纳已选 · ${selectedCount}`
              : `Accept selected · ${selectedCount}`,
          },
          type: selectedCount > 0 ? 'primary' : 'default',
          value: {
            action: 'weekly_opt_accept_selected',
            weekKey,
            lang,
          },
        },
        {
          tag: 'button',
          text: {
            tag: 'plain_text',
            content: hans
              ? `全部采纳 · ${pending.length}`
              : `Accept all · ${pending.length}`,
          },
          type: pending.length > 0 ? 'danger' : 'default',
          value: {
            action: 'weekly_opt_accept_all',
            weekKey,
            lang,
          },
        },
        {
          tag: 'button',
          text: {
            tag: 'plain_text',
            content: hans ? '采纳日志' : 'Accept log',
          },
          type: 'default',
          value: { action: 'weekly_opt_log', weekKey, lang },
        },
      ],
    })
  }

  elements.push({
    tag: 'note',
    elements: [
      {
        tag: 'plain_text',
        content: hans
          ? '推送对象：风控群 + Yan Haixiang · 时区：东八区 · 周期：近 7 日 · 可多选后批量采纳'
          : 'Group + Yan · Asia/Shanghai · last 7 days · multi-select then batch accept',
      },
    ],
  })

  return {
    config: { wide_screen_mode: true },
    header: {
      template: empty ? 'grey' : 'blue',
      title: {
        tag: 'plain_text',
        content: hans ? 'V Exchange · 每周周报' : 'V Exchange · Weekly report',
      },
    },
    elements,
  }
}

/** Compact ack after a user ticks one or more optimisations. */
export function weeklyOptAcceptAckCard(
  lang: Lang,
  entryOrEntries: WeeklyOptAcceptEntry | WeeklyOptAcceptEntry[],
  already: boolean,
  weekAcceptedCount: number,
): Record<string, unknown> {
  const hans = lang === 'zh-Hans' || lang === 'zh-Hant'
  const entries = Array.isArray(entryOrEntries) ? entryOrEntries : [entryOrEntries]
  const entry = entries[0]
  const when = entry
    ? new Date(entry.acceptedAt).toLocaleString(hans ? 'zh-CN' : 'en-SG', {
        timeZone: 'Asia/Shanghai',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : ''
  const multi = entries.length > 1
  const title = already && !multi
    ? hans
      ? '已在日志中'
      : 'Already logged'
    : hans
      ? multi
        ? `已采纳 ${entries.length} 项`
        : '已采纳并记录'
      : multi
        ? `Accepted ${entries.length}`
        : 'Accepted & logged'
  const body = [
    entry
      ? hans
        ? `• **周期：** ${entry.weekKey}`
        : `• **Week:** ${entry.weekKey}`
      : '',
    ...(multi
      ? entries
          .slice(0, 8)
          .map((e, i) => `• **${i + 1}.** ${e.text}`)
          .concat(entries.length > 8 ? [`• … +${entries.length - 8}`] : [])
      : entry
        ? [hans ? `• **内容：** ${entry.text}` : `• **Item:** ${entry.text}`]
        : []),
    when
      ? hans
        ? `• **记录时间：** ${when} CST`
        : `• **Logged at:** ${when} CST`
      : '',
    hans
      ? `• **本周已采纳：** **${weekAcceptedCount}** 条`
      : `• **Accepted this week:** **${weekAcceptedCount}**`,
    '',
    hans
      ? '_周报卡片仍可继续勾选；发送 **采纳日志** 查看全部记录。_'
      : '_Weekly card stays open for more ticks; send **accepted opts** for the full log._',
  ]
    .filter(Boolean)
    .join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: already && !multi ? 'grey' : 'green',
      title: { tag: 'plain_text', content: title },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: body } },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: hans ? '查看采纳日志' : 'View accept log',
            },
            type: 'default',
            value: {
              action: 'weekly_opt_log',
              weekKey: entry?.weekKey || '',
              lang,
            },
          },
        ],
      },
    ],
  }
}

/** List card for accepted weekly optimisations. */
export function weeklyOptAcceptLogCard(
  lang: Lang,
  entries: WeeklyOptAcceptEntry[],
  weekKey?: string,
): Record<string, unknown> {
  const hans = lang === 'zh-Hans' || lang === 'zh-Hant'
  const scope = weekKey
    ? hans
      ? `本周（${weekKey}）`
      : `Week ${weekKey}`
    : hans
      ? '全部'
      : 'All'
  const lines =
    entries.length === 0
      ? [hans ? '_暂无已采纳的优化项。_' : '_No accepted optimisations yet._']
      : entries.slice(0, 40).map((e, i) => {
          const when = new Date(e.acceptedAt).toLocaleString(hans ? 'zh-CN' : 'en-SG', {
            timeZone: 'Asia/Shanghai',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          })
          const who = e.acceptedByName || e.acceptedBy.slice(0, 12)
          return `${i + 1}. **${e.text.slice(0, 160)}**\n• ${e.weekKey} · ${who} · ${when} CST`
        })
  const body = [
    hans ? `📒 **周报优化采纳日志**（${scope}）` : `📒 **Weekly opt accept log** (${scope})`,
    '',
    hans ? `• **条数：** **${entries.length}**` : `• **Count:** **${entries.length}**`,
    '',
    ...lines,
  ].join('\n')
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'turquoise',
      title: {
        tag: 'plain_text',
        content: hans ? '周报 · 采纳日志' : 'Weekly · accept log',
      },
    },
    elements: [{ tag: 'div', text: { tag: 'lark_md', content: body } }],
  }
}

/** Severity distribution — Feishu chart (VChart bar). Client ≥ 7.1. */
export function weeklySeverityChartElement(
  bySeverity: Record<string, number>,
): Record<string, unknown> {
  const values = ['P0', 'P1', 'P2', 'P3', '其他']
    .map((sev) => ({ sev, value: bySeverity[sev] || 0 }))
    .filter((r) => r.value > 0)
  const data = values.length ? values : [{ sev: '无', value: 0 }]
  return {
    tag: 'chart',
    aspect_ratio: '16:9',
    color_theme: 'brand',
    preview: true,
    chart_spec: {
      type: 'bar',
      title: { text: '严重度分布（DEMO）' },
      data: { values: data },
      xField: 'sev',
      yField: 'value',
      label: { visible: true },
    },
  }
}

/** Events per Shanghai calendar day — Feishu chart (VChart line). */
export function weeklyEventsTrendChartElement(
  incidents: IncidentRecord[],
  window: WeeklyWindow,
): Record<string, unknown> {
  const counts = new Map<string, number>()
  // Fill every day in the 7-day window so the axis is continuous
  for (let t = window.sinceMs; t <= window.untilMs; t += 86_400_000) {
    counts.set(shanghaiDayKey(t).slice(5), 0) // MM-DD
  }
  for (const inc of incidents) {
    const key = shanghaiDayKey(Math.max(inc.createdAt, inc.updatedAt)).slice(5)
    if (!counts.has(key)) counts.set(key, 0)
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  const values = [...counts.entries()].map(([day, value]) => ({ day, value }))
  return {
    tag: 'chart',
    aspect_ratio: '16:9',
    color_theme: 'rainbow',
    preview: true,
    chart_spec: {
      type: 'line',
      title: { text: '近 7 日事件数（DEMO）' },
      data: { values },
      xField: 'day',
      yField: 'value',
      label: { visible: true },
      point: { visible: true },
    },
  }
}

/**
 * DEMO card with VChart severity bar + daily event line.
 * Falls back gracefully on Feishu < 7.1 (placeholder upgrade hint).
 */
export function weeklyDemoCard(
  report: WeeklyReportPayload,
  opts?: {
    acceptedRecIds?: Iterable<string>
    selectedRecIds?: Iterable<string>
    lang?: Lang
  },
): Record<string, unknown> {
  const interactive = weeklyReportCard(report, {
    lang: opts?.lang || 'zh-Hans',
    acceptedRecIds: opts?.acceptedRecIds,
    selectedRecIds: opts?.selectedRecIds,
  })
  const tickElements = ((interactive.elements as Record<string, unknown>[]) || []).slice(1)
  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'orange',
      title: { tag: 'plain_text', content: '【DEMO】每周复盘' },
    },
    elements: [
      {
        tag: 'div',
        text: {
          tag: 'lark_md',
          content:
            '🧪 **图表演练**（飞书卡片 VChart · 客户端 ≥ 7.1 可交互放大）\n• 严重度柱状图 · 近 7 日事件折线',
        },
      },
      weeklySeverityChartElement(report.bySeverity),
      weeklyEventsTrendChartElement(report.incidents, report.window),
      { tag: 'hr' },
      { tag: 'div', text: { tag: 'lark_md', content: report.markdown } },
      ...tickElements,
    ],
  }
}
