/**
 * Reply language follows the user's latest explicit language switch.
 * Soft acks / bare @ keep the session language.
 * Run: npx tsx scripts/check-lang-switch.ts
 */
import { handleMessage } from '../api/lark/_lib/agent.ts'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.ts'
import type { Lang } from '../api/lark/_lib/types.ts'

const fails: string[] = []
const chat = 'check_lang_switch'
const user = 'check_lang_switch_u'

async function say(text: string, prefer: Lang) {
  clearSession(chat, user)
  const s = getSession(chat, user)
  s.preferredLang = prefer
  saveSession(chat, user, s)
  const r = await handleMessage({
    messageId: `lang_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
  } as any)
  return {
    title: (JSON.stringify(r?.card || {}).match(/"content":"([^"]*)"/) || [])[1] || '',
    lang: getSession(chat, user).preferredLang,
  }
}

const isZh = (l: Lang) => l === 'zh-Hans' || l === 'zh-Hant'

const cases: Array<{ text: string; prefer: Lang; want: 'zh' | 'en'; why: string }> = [
  { text: '排查', prefer: 'en', want: 'zh', why: 'zh command switches EN session to zh' },
  { text: '行情', prefer: 'en', want: 'zh', why: 'zh market keyword switches to zh' },
  { text: 'investigate', prefer: 'zh-Hans', want: 'en', why: 'EN command switches zh session to en' },
  { text: 'market', prefer: 'zh-Hans', want: 'en', why: 'EN market keyword switches to en' },
  { text: 'ok', prefer: 'zh-Hans', want: 'zh', why: 'soft ack keeps zh' },
  { text: '', prefer: 'zh-Hans', want: 'zh', why: 'bare @ keeps zh' },
]

for (const c of cases) {
  const { title, lang } = await say(c.text, c.prefer)
  const got = isZh(lang) ? 'zh' : 'en'
  if (got !== c.want) {
    fails.push(`${JSON.stringify(c.text)} prefer=${c.prefer}: session lang=${lang}, want ${c.want} (${c.why}); title=${title}`)
  } else {
    console.log('PASS', JSON.stringify(c.text), c.prefer, '->', lang, '|', title)
  }
}

clearSession(chat, user)

if (fails.length) {
  console.error('LANG_SWITCH_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('LANG_SWITCH_OK')
