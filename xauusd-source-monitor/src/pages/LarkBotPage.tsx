import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useLocale } from '../i18n/locale'
import { isZh, zhUi } from '../i18n/zh'

const EVENT_URL = 'https://vex-llm-proxy.vercel.app/api/lark/event'
const INCIDENTS_URL = 'https://vex-llm-proxy.vercel.app/api/lark/incidents'

type Status = {
  ok?: boolean
  larkConfigured?: boolean
  hasOpenAI?: boolean
  hasVerificationToken?: boolean
  readyForConversation?: boolean
  chatReady?: boolean
  eventsDelivered?: boolean
  recentInbound?: { at?: string; kind?: string; result?: string; textPreview?: string }[]
  nextStep?: string
  bot?: {
    name?: string | null
    openId?: string | null
    tokenOk?: boolean
    chatCount?: number
    chatNames?: string[]
    error?: string | null
    openDmFeishu?: string | null
    openDmLark?: string | null
  }
  error?: string
}

export function LarkBotPage() {
  const { t, lang } = useLocale()
  const { canConfigure } = useAuth()
  const canLark = canConfigure('lark')
  const [status, setStatus] = useState<Status | null>(null)
  const [smokeOut, setSmokeOut] = useState<string>('')
  const [smokeBusy, setSmokeBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const r = await fetch('/api/lark/event')
        const data = (await r.json()) as Status
        if (!cancelled) setStatus(data)
      } catch (e) {
        if (!cancelled) {
          setStatus({ ok: false, error: e instanceof Error ? e.message : 'unreachable' })
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const runSmoke = async (text: string) => {
    setSmokeBusy(true)
    setSmokeOut('')
    try {
      const r = await fetch('/api/lark/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const data = await r.json()
      setSmokeOut(JSON.stringify(data, null, 2))
    } catch (e) {
      setSmokeOut(e instanceof Error ? e.message : 'smoke failed')
    } finally {
      setSmokeBusy(false)
    }
  }

  const zh = isZh(lang)
  const z = (s: string) => zhUi(lang, s)
  const bot = status?.bot

  return (
    <div className="page lark-page">
      <header className="page-head">
        <h2>{t('navLark')}</h2>
        <p className="page-sub">{t('larkSub')}</p>
      </header>

      <section className="lark-section">
        <h3>{t('larkStatusTitle')}</h3>
        <ul className="lark-status-list">
          <li>
            {t('larkStatusWebhook')}:{' '}
            <code className={status?.ok ? 'ok' : 'bad'}>{status?.ok ? 'up' : status?.error || '…'}</code>
          </li>
          <li>
            {t('larkStatusCreds')}:{' '}
            <code className={status?.larkConfigured ? 'ok' : 'bad'}>
              {status?.larkConfigured ? 'configured' : 'missing LARK_APP_ID/SECRET'}
            </code>
          </li>
          <li>
            OpenAI:{' '}
            <code className={status?.hasOpenAI ? 'ok' : 'bad'}>
              {status?.hasOpenAI ? 'ready' : 'optional fallback = rules'}
            </code>
          </li>
          <li>
            Lark token:{' '}
            <code className={bot?.tokenOk ? 'ok' : 'bad'}>
              {bot?.tokenOk ? 'ok' : bot?.error || '…'}
            </code>
          </li>
          <li>
            Bot:{' '}
            <code className={bot?.name ? 'ok' : 'bad'}>{bot?.name || '…'}</code>
          </li>
          <li>
            {zh ? z('已加入會話：') : 'Chats joined: '}
            <code className={(bot?.chatCount || 0) > 0 ? 'ok' : 'bad'}>
              {typeof bot?.chatCount === 'number' ? bot.chatCount : '…'}
            </code>
            {(bot?.chatNames || []).length > 0 ? ` — ${bot?.chatNames?.join(', ')}` : ''}
          </li>
          <li>
            {zh ? z('事件送達 webhook：') : 'Events reaching webhook: '}
            <code className={status?.eventsDelivered ? 'ok' : 'bad'}>
              {status?.eventsDelivered ? 'yes' : 'none yet'}
            </code>
          </li>
        </ul>
        {status?.nextStep ? (
          <p className={status.eventsDelivered ? 'muted' : 'bad'} style={{ whiteSpace: 'pre-wrap' }}>
            {status.nextStep}
          </p>
        ) : null}
        {!status?.eventsDelivered ? (
          <div className="lark-section" style={{ marginTop: '0.5rem', padding: 0, border: 'none' }}>
            <p>
              {zh
                ? z(
                    '目前伺服器已就緒，但飛書沒有把訊息推到 webhook——所以私聊沒有回覆。請在開放平台完成下方事件訂閱（最常見原因）。',
                  )
                : 'Server is ready, but Feishu/Lark is not pushing messages to the webhook — that is why DMs stay silent. Fix Event Subscription in the Developer Console (most common cause):'}
            </p>
            <ol className="lark-steps">
              <li>
                {zh ? z('事件訂閱 → 选择「将事件发送至开发者服务器」（不要用长连接）') : 'Event Subscription → “Send events to developer’s server” (NOT long connection)'}
              </li>
              <li>
                Request URL = <code>{EVENT_URL}</code> → {zh ? z('保存并通过校验') : 'Save & pass verification'}
              </li>
              <li>
                {zh ? z('Encrypt Key 留空／关闭') : 'Encrypt Key empty / OFF'}
              </li>
              <li>
                {zh ? z('已订阅') : 'Subscribed:'} <code>im.message.receive_v1</code>
              </li>
              <li>
                {zh ? z('发布应用版本后，再给机器人发 Hi') : 'Publish the app version, then send Hi again'}
              </li>
            </ol>
          </div>
        ) : null}
        {(status?.recentInbound || []).length > 0 ? (
          <pre className="lark-smoke-out" style={{ maxHeight: 180 }}>
            {JSON.stringify(status?.recentInbound, null, 2)}
          </pre>
        ) : null}
        <div className="lark-smoke-actions" style={{ marginTop: '0.75rem' }}>
          {bot?.openDmFeishu ? (
            <a className="archive-btn" href={bot.openDmFeishu} target="_blank" rel="noreferrer">
              {zh ? z('飛書打開私聊') : 'Open DM (Feishu)'}
            </a>
          ) : null}
          {bot?.openDmLark ? (
            <a className="archive-btn" href={bot.openDmLark} target="_blank" rel="noreferrer">
              {zh ? z('Lark 打開私聊') : 'Open DM (Lark)'}
            </a>
          ) : null}
        </div>
        <p className="muted">
          {zh ? z('網頁版風險台保持不變。') : 'The web risk desk stays fully available.'}{' '}
          <a href="/#/investigate">{zh ? z('打開 Investigate') : 'Open Investigate'}</a>
        </p>
      </section>

      <section className="lark-section">
        <h3>{zh ? z('開始對話') : 'Start chatting'}</h3>
        <ol className="lark-steps">
          <li>
            {zh ? z('事件訂閱 Request URL 必須是：') : 'Event subscription Request URL must be:'}{' '}
            <code>{EVENT_URL}</code>
            {zh ? z('（Encrypt Key 關閉）') : ' (Encrypt Key OFF)'}
          </li>
          <li>
            {zh ? z('訂閱：') : 'Subscribe:'} <code>im.message.receive_v1</code>,{' '}
            <code>card.action.trigger</code>
          </li>
          <li>
            {zh
              ? '消息卡片请求网址（Card Request URL）也设为同一地址（或 /api/lark/card），否则点按钮会提示 Card callback isn’t configured。排查卡按钮：已完成此步／生成排查报告／结束归档／复盘清单。'
              : 'Also set Card Request URL to the same host (or /api/lark/card). Otherwise taps show “Card callback isn’t configured”. Investigate card buttons: Step done / Generate report / Done / Review.'}
          </li>
          <li>
            {zh
              ? '用上方按鈕打開私聊，或把「VE AI风控小助手」加進風險群，然後發送 hi / 你好 / help'
              : 'Use the DM button above, or add “VE AI风控小助手” to a risk group, then send hi / 你好 / help'}
          </li>
          <li>
            {zh
              ? '群聊請 @機器人；私聊可直接發。'
              : 'In groups @ the bot; DMs work without @.'}
          </li>
        </ol>
      </section>

      <section className="lark-section">
        <h3>{t('larkCapabilitiesTitle')}</h3>
        <ul className="lark-caps">
          <li>{t('larkCap1')}</li>
          <li>{t('larkCap2')}</li>
          <li>{t('larkCap3')}</li>
          <li>{t('larkCap4')}</li>
          <li>{t('larkCap5')}</li>
          <li>{t('larkCap6')}</li>
          <li>{t('larkCap7')}</li>
        </ul>
      </section>

      <section className="lark-section">
        <h3>{t('larkSmokeTitle')}</h3>
        <p className="muted">{t('larkSmokeSub')}</p>
        <div className="lark-smoke-actions">
          <button
            type="button"
            className="archive-btn"
            disabled={smokeBusy || !canLark}
            onClick={() => runSmoke(zh ? z('今天黄金行情怎么样') : 'What are gold market trends today?')}
          >
            {zh ? z('測市況') : 'Test market'}
          </button>
          <button
            type="button"
            className="archive-btn"
            disabled={smokeBusy || !canLark}
            onClick={() =>
              runSmoke(
                zh
                  ? 'investigate IDX-01 excluded，Mark 偏离 48bps'
                  : 'investigate IDX-01 excluded, Mark 48bps',
              )
            }
          >
            {zh ? z('測排查') : 'Test investigate'}
          </button>
          <a className="muted" href={INCIDENTS_URL} target="_blank" rel="noreferrer">
            incidents API
          </a>
        </div>
        {smokeOut ? <pre className="lark-smoke-out">{smokeOut}</pre> : null}
      </section>
    </div>
  )
}
