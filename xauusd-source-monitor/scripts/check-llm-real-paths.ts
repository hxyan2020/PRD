/**
 * Static audit: every surface that must use a real LLM actually calls OpenAI.
 * Run: npx tsx scripts/check-llm-real-paths.ts
 */
import fs from 'node:fs/promises'

const fails: string[] = []
const root = new URL('../api/lark/', import.meta.url)

async function read(rel: string) {
  return fs.readFile(new URL(rel, root), 'utf8')
}

const agent = await read('_lib/agent.ts')
const llm = await read('_lib/llm.ts')
const market = await read('_lib/market.ts')
const daily = await read('daily-market-report.ts')
const osc = await read('_lib/oscillationAlert.ts')
const oscRoute = await read('oscillation-alert.ts')

// Core OpenAI wiring
if (!llm.includes("fetch('https://api.openai.com/v1/chat/completions'")) {
  fails.push('llm.ts missing OpenAI chat completions URL')
}
if (!llm.includes('openaiKeyConfigured') || !llm.includes('consumeRealLlmTurnFlag')) {
  fails.push('llm.ts missing key gate / real-LLM turn flag')
}
if (!llm.includes('markRealLlmUsed()')) {
  fails.push('llm.ts must mark real LLM spend')
}

// Paths that MUST call real LLM (via enrichWithLlm / chatComplete / enrichDaily / translate)
const must = [
  {
    name: 'chat / banter / soft Q&A',
    ok:
      agent.includes('answerWithLlmRetry') &&
      (agent.match(/answerWithLlmRetry\(/g) || []).length >= 4,
  },
  {
    name: 'investigation report draft',
    ok:
      agent.includes('buildProceedInvestigationReport') &&
      /async function buildProceedInvestigationReport[\s\S]*?enrichWithLlm\(/.test(agent),
  },
  {
    name: 'report revise',
    ok: /async function reviseReportDraft[\s\S]*?enrichWithLlm\(/.test(agent),
  },
  {
    name: 'image OCR',
    ok: agent.includes('describeImage(') && llm.includes('export async function describeImage'),
  },
  {
    name: 'daily market AI enrich (cmd)',
    ok:
      agent.includes('enrichDailyMarketWithAi') &&
      (agent.includes('真实 LLM') || agent.includes('real LLM')),
  },
  {
    name: 'daily market AI enrich (cron)',
    ok:
      daily.includes('enrichDailyMarketWithAi') &&
      daily.includes('aiUsed') &&
      market.includes('chatCompleteDetailed'),
  },
  {
    name: 'osc news translate',
    ok:
      osc.includes('translateHeadlineForLang') &&
      oscRoute.includes('localizeOscillationNews') &&
      agent.includes('localizeOscillationNews'),
  },
  {
    name: 'no silent AI claim without aiUsed',
    ok:
      market.includes('aiUsed') &&
      daily.includes('dailyMarketIntro(marketLang, dayKey, at,') &&
      daily.includes('aiUsed'),
  },
  {
    name: 'LLM miss labeled on report fallback',
    ok: agent.includes('规则底稿 · LLM 不可用') || agent.includes('LLM unavailable'),
  },
  {
    name: 'skip rules token double-count after real LLM',
    ok:
      agent.includes('consumeRealLlmTurnFlag()') &&
      /if \(!consumeRealLlmTurnFlag\(\)\)/.test(agent),
  },
]

for (const m of must) {
  if (!m.ok) fails.push(`MUST_LLM:${m.name}`)
}

// Intentional rules-only (must NOT pretend to be LLM-only)
const weekly = await read('_lib/weeklyReport.ts')
if (weekly.includes('chatComplete') || weekly.includes('enrichWithLlm')) {
  fails.push('weekly report unexpectedly uses LLM (was rules-only by product)')
}

// Bare market must not pretend to be AI morning
if (!agent.includes('非 AI 早报') && !agent.includes('not the AI morning')) {
  fails.push('bare market missing non-AI disclaimer')
}

console.log({
  mustPass: must.filter((m) => m.ok).map((m) => m.name),
  mustFail: must.filter((m) => !m.ok).map((m) => m.name),
})
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'LLM_REAL_PATHS_OK')
process.exit(fails.length ? 1 : 0)
