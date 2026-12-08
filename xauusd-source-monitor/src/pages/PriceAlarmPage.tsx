import { useCallback, useEffect, useMemo, useState } from 'react'
import { assetClassLabel, classifyAsset } from '../engine/priceAlarm/assetClass'
import { SAMPLE_API_URL, SAMPLE_QUOTE_SUMMARY } from '../engine/priceAlarm/fixture'
import { fetchSourceMid } from '../engine/priceAlarm/liveQuotes'
import {
  formatSpreadPct,
  internalSpreadPct,
  maxPriceTimeKey,
  midPrice,
  parseQuoteApiPayload,
  vsSourceSpreadPct,
} from '../engine/priceAlarm/parseQuoteApi'
import {
  findSource,
  kindLabel,
  sourcesForClass,
  suggestSourceId,
} from '../engine/priceAlarm/quoteSources'
import {
  DEFAULT_THRESHOLD_PCT,
  ensureConfigs,
  loadState,
  pushArchive,
  saveState,
} from '../engine/priceAlarm/store'
import type {
  AssetClass,
  PriceAlarmState,
  QuoteRow,
  SymbolConfig,
} from '../engine/priceAlarm/types'
import { loadSettings } from '../copilot/storage'
import { useLocale } from '../i18n/locale'

const PA_LARK_URL = 'https://quote-ai-troubleshooting-bot.vercel.app/api/lark/price-alarm-alert'

type LiveMap = Record<
  string,
  { mid: number | null; spreadPct: number | null; internalPct: number; error?: string; via?: string }
>

type RowView = {
  r: QuoteRow
  ac: AssetClass
  srcName: string | null
  srcKind: string | null
  L: LiveMap[string] | undefined
  thr: number
  over: boolean
  yellow: boolean
  sourceMissing: boolean
}

async function pullQuotePayload(apiUrl: string): Promise<unknown> {
  const trimmed = apiUrl.trim()
  if (!trimmed) throw new Error('API URL empty')

  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 12_000)
    const r = await fetch(trimmed, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    })
    clearTimeout(t)
    if (r.ok) return await r.json()
  } catch {
    /* fall through */
  }

  const proxy = `/api/price-alarm?action=proxy&url=${encodeURIComponent(trimmed)}`
  const r2 = await fetch(proxy)
  const j = await r2.json().catch(() => ({}))
  if (!r2.ok) {
    throw new Error(
      (j as { error?: string }).error ||
        `Fetch failed (${r2.status}). For LAN APIs use Paste JSON or run the desk on the same network over HTTP.`,
    )
  }
  return j
}

function thresholdFor(cfg: SymbolConfig | undefined, globalPct: number): number {
  if (cfg?.thresholdPct != null && Number.isFinite(cfg.thresholdPct)) return cfg.thresholdPct
  return globalPct
}

export function PriceAlarmPage() {
  const { lang, t } = useLocale()
  const zh = lang === 'zh-Hant'

  const [state, setState] = useState<PriceAlarmState>(() => loadState())
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [filter, setFilter] = useState('')
  const [classFilter, setClassFilter] = useState<AssetClass | 'all'>('all')
  const [reviewSym, setReviewSym] = useState<string | null>(null)
  const [live, setLive] = useState<LiveMap>({})
  const [liveBusy, setLiveBusy] = useState(false)
  const [alarmsOnly, setAlarmsOnly] = useState(false)
  const [ingestOpen, setIngestOpen] = useState(true)
  const [larkBusy, setLarkBusy] = useState(false)
  const [larkOut, setLarkOut] = useState<string | null>(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    // After first accepted snapshot, collapse ingest on narrow screens to free vertical space
    if (!state.lastLiveAt || typeof window === 'undefined') return
    if (window.matchMedia('(max-width: 720px)').matches) setIngestOpen(false)
  }, [state.lastLiveAt])

  const rows = state.lastLive || []

  const filtered = useMemo(() => {
    const q = filter.trim().toUpperCase()
    return rows.filter((r) => {
      const cfg = state.configs[r.symbol]
      if (classFilter !== 'all' && (cfg?.assetClass || classifyAsset(r.symbol)) !== classFilter) {
        return false
      }
      if (q && !r.symbol.toUpperCase().includes(q)) return false
      if (alarmsOnly) {
        const thr = thresholdFor(cfg, state.globalThresholdPct)
        const L = live[r.symbol]
        const hit =
          (L?.spreadPct != null && L.spreadPct >= thr && !cfg?.alarmDismissed) ||
          (L?.internalPct != null && L.internalPct >= thr && !cfg?.alarmDismissed) ||
          cfg?.needsReview
        if (!hit) return false
      }
      return true
    })
  }, [rows, filter, classFilter, alarmsOnly, state.configs, state.globalThresholdPct, live])

  const alarmCount = useMemo(() => {
    let n = 0
    if (state.staleAlarm && !state.staleAlarmDismissed) n++
    for (const r of rows) {
      const cfg = state.configs[r.symbol]
      const thr = thresholdFor(cfg, state.globalThresholdPct)
      const L = live[r.symbol]
      if (cfg?.alarmDismissed) continue
      if (L?.spreadPct != null && L.spreadPct >= thr) n++
      else if (L?.internalPct != null && L.internalPct >= thr) n++
    }
    return n
  }, [rows, live, state])

  const applyRows = useCallback(
    (raw: unknown, apiUrl: string, forceAccept: boolean) => {
      const parsed = parseQuoteApiPayload(raw)
      if (!parsed.length) throw new Error(zh ? '沒有解析到報價列' : 'No quote rows parsed')
      const maxPt = maxPriceTimeKey(parsed)
      const now = Date.now()

      setState((prev) => {
        let next = { ...prev, apiUrl: apiUrl || prev.apiUrl }
        const isStale =
          !forceAccept &&
          prev.lastAcceptedMaxPriceTime != null &&
          maxPt !== '' &&
          maxPt === prev.lastAcceptedMaxPriceTime

        if (isStale) {
          next = pushArchive(next, {
            fetchedAt: now,
            apiUrl: next.apiUrl,
            accepted: false,
            reason: 'stale_priceTime',
            maxPriceTime: maxPt,
            rows: parsed,
          })
          return {
            ...next,
            staleAlarm: true,
            staleAlarmDismissed: false,
          }
        }

        let configs = ensureConfigs(parsed, next.configs)
        for (const r of parsed) {
          const cfg = configs[r.symbol]
          const thr = thresholdFor(cfg, next.globalThresholdPct)
          const internal = internalSpreadPct(r.bid, r.ask)
          if (internal >= thr) {
            configs = {
              ...configs,
              [r.symbol]: { ...cfg, needsReview: true, alarmDismissed: false },
            }
          }
        }

        next = pushArchive(next, {
          fetchedAt: now,
          apiUrl: next.apiUrl,
          accepted: true,
          maxPriceTime: maxPt,
          rows: parsed,
        })
        return {
          ...next,
          configs,
          lastLive: parsed,
          lastLiveAt: now,
          lastAcceptedMaxPriceTime: maxPt,
          staleAlarm: false,
          staleAlarmDismissed: false,
        }
      })
    },
    [zh],
  )

  const onPull = async () => {
    setBusy(true)
    setErr(null)
    try {
      const url = state.apiUrl.trim() || SAMPLE_API_URL
      const raw = await pullQuotePayload(url)
      applyRows(raw, url, false)
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const onForcePullRetry = async () => {
    setBusy(true)
    setErr(null)
    try {
      const url = state.apiUrl.trim() || SAMPLE_API_URL
      const raw = await pullQuotePayload(url)
      applyRows(raw, url, true)
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const onLoadSample = () => {
    setErr(null)
    setState((s) => ({ ...s, apiUrl: SAMPLE_API_URL }))
    applyRows(SAMPLE_QUOTE_SUMMARY, SAMPLE_API_URL, false)
  }

  const onPasteApply = () => {
    setErr(null)
    try {
      const raw = JSON.parse(pasteText)
      applyRows(raw, state.apiUrl || 'pasted://json', false)
      setPasteOpen(false)
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    }
  }

  const refreshLiveSpreads = useCallback(
    async (targetRows: QuoteRow[], configs: Record<string, SymbolConfig>) => {
      setLiveBusy(true)
      const map: LiveMap = {}
      const queue = [...targetRows]
      const workers = Array.from({ length: 4 }, async () => {
        while (queue.length) {
          const r = queue.shift()
          if (!r) break
          const cfg = configs[r.symbol]
          const apiMid = midPrice(r.bid, r.ask)
          const internal = internalSpreadPct(r.bid, r.ask)
          const srcId = cfg?.sourceId ?? null
          if (!srcId) {
            map[r.symbol] = {
              mid: null,
              spreadPct: null,
              internalPct: internal,
              error: zh ? '沒有匹配報價源' : 'No quote source matched',
            }
            continue
          }
          const res = await fetchSourceMid(r.symbol, srcId)
          const spreadPct =
            res.mid != null && Number.isFinite(res.mid) ? vsSourceSpreadPct(apiMid, res.mid) : null
          map[r.symbol] = {
            mid: res.mid,
            spreadPct,
            internalPct: internal,
            error: res.error,
            via: res.via,
          }
          if (spreadPct != null) {
            const thr = thresholdFor(cfg, state.globalThresholdPct)
            if (spreadPct >= thr) {
              setState((prev) => {
                const c = prev.configs[r.symbol]
                if (!c) return prev
                if (spreadPct >= thr && !c.alarmDismissed) {
                  return {
                    ...prev,
                    configs: {
                      ...prev.configs,
                      [r.symbol]: { ...c, needsReview: c.needsReview || spreadPct >= thr },
                    },
                  }
                }
                return prev
              })
            }
          }
        }
      })
      await Promise.all(workers)
      setLive(map)
      setLiveBusy(false)
    },
    [zh, state.globalThresholdPct],
  )

  useEffect(() => {
    if (!rows.length) return
    void refreshLiveSpreads(rows, state.configs)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when snapshot identity changes
  }, [state.lastLiveAt])

  const updateConfig = (symbol: string, patch: Partial<SymbolConfig>) => {
    setState((prev) => ({
      ...prev,
      configs: {
        ...prev.configs,
        [symbol]: { ...prev.configs[symbol], symbol, ...patch } as SymbolConfig,
      },
    }))
  }

  /** Dry-run / force the Yan-only Lark card via permanent Vercel gateway. */
  const pushLark = async (mode: 'dry' | 'send') => {
    setLarkBusy(true)
    setLarkOut(null)
    try {
      const settings = loadSettings()
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (settings.deskToken?.trim()) headers['X-Desk-Token'] = settings.deskToken.trim()
      const payload =
        rows.length > 0
          ? {
              header: ['sym', 'bid', 'ask', 'priceTime'],
              data: rows.map((r) => [r.symbol, r.bid, r.ask, r.priceTime]),
            }
          : undefined
      const body: Record<string, unknown> = {
        dry: mode === 'dry',
        sample: !payload,
        thresholdPct: state.globalThresholdPct,
        lang: zh ? 'zh-Hant' : 'zh-Hans',
        force: mode === 'send',
      }
      if (payload) body.payload = payload
      const r = await fetch(PA_LARK_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      })
      const j = await r.json()
      setLarkOut(JSON.stringify(j, null, 2))
    } catch (e) {
      setLarkOut(e instanceof Error ? e.message : String(e))
    } finally {
      setLarkBusy(false)
    }
  }

  const reviewCfg = reviewSym ? state.configs[reviewSym] : null
  const reviewSources = reviewCfg ? sourcesForClass(reviewCfg.assetClass) : []

  const rowViews: RowView[] = filtered.map((r) => {
    const cfg = state.configs[r.symbol]
    const ac = cfg?.assetClass || classifyAsset(r.symbol)
    const src = findSource(cfg?.sourceId)
    const L = live[r.symbol]
    const thr = thresholdFor(cfg, state.globalThresholdPct)
    const over =
      !cfg?.alarmDismissed &&
      ((L?.spreadPct != null && L.spreadPct >= thr) ||
        (L?.internalPct != null && L.internalPct >= thr))
    const yellow = Boolean(cfg?.needsReview || over)
    const sourceMissing = !cfg?.sourceId || ac === 'unmatched'
    return {
      r,
      ac,
      srcName: src ? (zh ? src.nameZh : src.name) : cfg?.sourceId || null,
      srcKind: src ? kindLabel(src.kind, zh) : null,
      L,
      thr,
      over,
      yellow,
      sourceMissing,
    }
  })

  const renderActions = (v: RowView, compact?: boolean) => (
    <div className={compact ? 'pa-card-actions' : 'pa-actions-cell'}>
      <button
        type="button"
        className={compact ? 'archive-btn' : 'text-link'}
        onClick={() => setReviewSym(v.r.symbol)}
      >
        {t('paReview')}
      </button>
      {v.over && (
        <button
          type="button"
          className={compact ? 'archive-btn' : 'text-link'}
          onClick={() => updateConfig(v.r.symbol, { alarmDismissed: true })}
        >
          {t('paDismiss')}
        </button>
      )}
    </div>
  )

  return (
    <div className="panel price-alarm-page">
      <header className="panel-head pa-panel-head">
        <div>
          <p className="kicker">{t('paKicker')}</p>
          <h2>
            {t('paTitle')}
            {alarmCount > 0 && (
              <span className="pa-alarm-badge pa-alarm-badge-inline" title={t('paActiveAlarms')}>
                {alarmCount}
              </span>
            )}
          </h2>
          <p className="muted pa-sub desktop-copy">{t('paSub')}</p>
          <p className="muted pa-sub mobile-copy">{t('paSubShort')}</p>
        </div>
      </header>

      {state.staleAlarm && !state.staleAlarmDismissed && (
        <div className="pa-banner pa-banner-stale" role="alert">
          <div>
            <strong>{t('paStaleTitle')}</strong>
            <p className="muted">{t('paStaleBody')}</p>
          </div>
          <div className="pa-banner-actions">
            <button
              type="button"
              className="archive-btn primary-archive"
              disabled={busy}
              onClick={() => void onForcePullRetry()}
            >
              {t('paPullRetry')}
            </button>
            <button
              type="button"
              className="archive-btn"
              onClick={() => setState((s) => ({ ...s, staleAlarmDismissed: true }))}
            >
              {t('paDismiss')}
            </button>
          </div>
        </div>
      )}

      <section className={`pa-ingest cardish${ingestOpen ? ' open' : ' collapsed'}`}>
        <div className="pa-ingest-head">
          <h3>{t('paIngestTitle')}</h3>
          <button
            type="button"
            className="archive-btn pa-ingest-toggle mobile-only-flex"
            aria-expanded={ingestOpen}
            onClick={() => setIngestOpen((v) => !v)}
          >
            {ingestOpen ? t('paIngestHide') : t('paIngestShow')}
          </button>
        </div>
        {!ingestOpen && state.lastLiveAt && (
          <div className="pa-ingest-summary mobile-only-flex">
            <p className="muted pa-meta">
              {rows.length} {t('paSymbols')} · {state.globalThresholdPct.toFixed(2)}% ·{' '}
              <code>{state.lastAcceptedMaxPriceTime || '—'}</code>
            </p>
            <div className="pa-row-actions pa-ingest-quick">
              <button
                type="button"
                className="archive-btn primary-archive"
                disabled={busy}
                onClick={() => void onPull()}
              >
                {busy ? t('paPulling') : t('paPull')}
              </button>
              <button type="button" className="archive-btn" onClick={onLoadSample}>
                {t('paLoadSample')}
              </button>
            </div>
          </div>
        )}
        <div className="pa-ingest-body">
          <p className="muted pa-hint desktop-copy">{t('paIngestHint')}</p>
          <p className="muted pa-hint mobile-copy">{t('paIngestHintShort')}</p>
          <label className="ao-field">
            <span>{t('paApiUrl')}</span>
            <input
              value={state.apiUrl}
              onChange={(e) => setState((s) => ({ ...s, apiUrl: e.target.value }))}
              placeholder={SAMPLE_API_URL}
              spellCheck={false}
              inputMode="url"
              autoCapitalize="off"
              autoCorrect="off"
            />
          </label>
          <div className="pa-row-actions">
            <button
              type="button"
              className="archive-btn primary-archive"
              disabled={busy}
              onClick={() => void onPull()}
            >
              {busy ? t('paPulling') : t('paPull')}
            </button>
            <button type="button" className="archive-btn" onClick={() => setPasteOpen((v) => !v)}>
              {t('paPasteJson')}
            </button>
            <button type="button" className="archive-btn" onClick={onLoadSample}>
              {t('paLoadSample')}
            </button>
            <label className="pa-thresh">
              <span>{t('paGlobalThreshold')}</span>
              <input
                type="number"
                min={0.01}
                step={0.01}
                inputMode="decimal"
                value={state.globalThresholdPct}
                onChange={(e) =>
                  setState((s) => ({
                    ...s,
                    globalThresholdPct: Math.max(0.01, Number(e.target.value) || DEFAULT_THRESHOLD_PCT),
                  }))
                }
              />
              <span>%</span>
            </label>
          </div>
          {pasteOpen && (
            <div className="pa-paste">
              <textarea
                rows={6}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder='{"header":["sym","bid","ask","priceTime"],"data":[...]}'
                spellCheck={false}
              />
              <button type="button" className="archive-btn primary-archive" onClick={onPasteApply}>
                {t('paApplyPaste')}
              </button>
            </div>
          )}
          {err && <p className="ao-error">{err}</p>}
          {state.lastLiveAt && (
            <p className="muted pa-meta">
              {t('paLastAccepted')}: {new Date(state.lastLiveAt).toLocaleString()} · priceTime max{' '}
              <code>{state.lastAcceptedMaxPriceTime || '—'}</code> · {rows.length} {t('paSymbols')}
              {liveBusy ? ` · ${t('paComparing')}` : ''}
            </p>
          )}
        </div>
      </section>

      <section className="pa-filters">
        <input
          className="pa-search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('paSearchPh')}
        />
        <select
          className="ao-select pa-class-select"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value as AssetClass | 'all')}
        >
          <option value="all">{t('paFilterAll')}</option>
          <option value="forex">{assetClassLabel('forex', zh ? 'zh' : 'en')}</option>
          <option value="crypto">{assetClassLabel('crypto', zh ? 'zh' : 'en')}</option>
          <option value="commodity">{assetClassLabel('commodity', zh ? 'zh' : 'en')}</option>
          <option value="equity">{assetClassLabel('equity', zh ? 'zh' : 'en')}</option>
          <option value="index">{assetClassLabel('index', zh ? 'zh' : 'en')}</option>
          <option value="unmatched">{assetClassLabel('unmatched', zh ? 'zh' : 'en')}</option>
        </select>
        <label className="pa-check">
          <input type="checkbox" checked={alarmsOnly} onChange={(e) => setAlarmsOnly(e.target.checked)} />
          {t('paAlarmsOnly')}
        </label>
        <button
          type="button"
          className="archive-btn"
          disabled={!rows.length || liveBusy}
          onClick={() => void refreshLiveSpreads(rows, state.configs)}
        >
          {t('paRefreshSpreads')}
        </button>
      </section>

      <div className="pa-table-wrap pa-desktop-only">
        <table className="pa-table">
          <thead>
            <tr>
              <th>{t('paColSymbol')}</th>
              <th>{t('paColClass')}</th>
              <th>{t('paColBidAsk')}</th>
              <th>{t('paColPriceTime')}</th>
              <th>{t('paColSource')}</th>
              <th>{t('paColInternal')}</th>
              <th>{t('paColVsSource')}</th>
              <th>{t('paColThr')}</th>
              <th>{t('paColActions')}</th>
            </tr>
          </thead>
          <tbody>
            {!rowViews.length && (
              <tr>
                <td colSpan={9} className="muted">
                  {t('paEmpty')}
                </td>
              </tr>
            )}
            {rowViews.map((v) => (
              <tr
                key={v.r.symbol}
                className={[v.yellow ? 'pa-row-yellow' : '', v.over ? 'pa-row-alarm' : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                <td>
                  <code>{v.r.symbol}</code>
                  {v.over && <span className="pa-dot" title={t('paAlarmActive')} />}
                </td>
                <td>
                  {v.ac === 'unmatched' ? (
                    <span className="pa-unmatched">{assetClassLabel(v.ac, zh ? 'zh' : 'en')}</span>
                  ) : (
                    assetClassLabel(v.ac, zh ? 'zh' : 'en')
                  )}
                </td>
                <td className="mono">
                  {v.r.bid} / {v.r.ask}
                </td>
                <td className="mono">{v.r.priceTimeLabel}</td>
                <td>
                  {v.sourceMissing ? (
                    <span className="pa-unmatched">{t('paNoSource')}</span>
                  ) : (
                    <span>
                      {v.srcName}
                      {v.srcKind && <span className="pa-kind"> · {v.srcKind}</span>}
                    </span>
                  )}
                </td>
                <td className="mono">{formatSpreadPct(v.L?.internalPct)}</td>
                <td className="mono" title={v.L?.error || v.L?.via || ''}>
                  {v.L?.spreadPct != null ? formatSpreadPct(v.L.spreadPct) : v.L?.error ? '—' : '…'}
                  {v.L?.error && <span className="pa-live-err"> *</span>}
                </td>
                <td className="mono">{v.thr.toFixed(2)}%</td>
                <td>{renderActions(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pa-card-list pa-mobile-only" aria-live="polite">
        {!rowViews.length && <p className="muted pa-empty-card">{t('paEmpty')}</p>}
        {rowViews.map((v) => (
          <article
            key={v.r.symbol}
            className={['pa-card', v.yellow ? 'pa-row-yellow' : '', v.over ? 'pa-row-alarm' : '']
              .filter(Boolean)
              .join(' ')}
          >
            <header className="pa-card-head">
              <div className="pa-card-title">
                <code>{v.r.symbol}</code>
                {v.over && <span className="pa-dot" title={t('paAlarmActive')} />}
              </div>
              <span className={v.ac === 'unmatched' ? 'pa-unmatched pa-card-class' : 'pa-card-class'}>
                {assetClassLabel(v.ac, zh ? 'zh' : 'en')}
              </span>
            </header>
            <dl className="pa-card-grid">
              <div>
                <dt>{t('paColBidAsk')}</dt>
                <dd className="mono">
                  {v.r.bid} / {v.r.ask}
                </dd>
              </div>
              <div>
                <dt>{t('paColPriceTime')}</dt>
                <dd className="mono">{v.r.priceTimeLabel}</dd>
              </div>
              <div className="pa-card-span">
                <dt>{t('paColSource')}</dt>
                <dd>
                  {v.sourceMissing ? (
                    <span className="pa-unmatched">{t('paNoSource')}</span>
                  ) : (
                    <>
                      {v.srcName}
                      {v.srcKind && <span className="pa-kind"> · {v.srcKind}</span>}
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt>{t('paColInternal')}</dt>
                <dd className="mono">{formatSpreadPct(v.L?.internalPct)}</dd>
              </div>
              <div>
                <dt>{t('paColVsSource')}</dt>
                <dd className="mono" title={v.L?.error || v.L?.via || ''}>
                  {v.L?.spreadPct != null ? formatSpreadPct(v.L.spreadPct) : v.L?.error ? '—' : '…'}
                  {v.L?.error && <span className="pa-live-err"> *</span>}
                </dd>
              </div>
              <div>
                <dt>{t('paColThr')}</dt>
                <dd className="mono">{v.thr.toFixed(2)}%</dd>
              </div>
            </dl>
            {renderActions(v, true)}
          </article>
        ))}
      </div>

      <section className="pa-lark cardish">
        <h3>{t('paLarkTitle')}</h3>
        <p className="muted pa-hint">{t('paLarkHint')}</p>
        <div className="pa-row-actions">
          <button
            type="button"
            className="archive-btn"
            disabled={larkBusy}
            onClick={() => void pushLark('dry')}
          >
            {larkBusy ? t('paLarkBusy') : t('paLarkDry')}
          </button>
          <button
            type="button"
            className="archive-btn primary-archive"
            disabled={larkBusy}
            onClick={() => void pushLark('send')}
          >
            {t('paLarkSend')}
          </button>
        </div>
        {larkOut && <pre className="pa-lark-out">{larkOut}</pre>}
      </section>

      <section className="pa-archive">
        <h3>{t('paArchiveTitle')}</h3>
        <ul className="pa-archive-list">
          {state.archive.slice(0, 12).map((a) => (
            <li key={a.id}>
              <code>{new Date(a.fetchedAt).toLocaleString()}</code>
              {' · '}
              {a.accepted ? t('paAccepted') : t('paRejected')}
              {a.reason ? ` (${a.reason})` : ''}
              {' · '}
              {a.rows.length} sym · priceTime <code>{a.maxPriceTime}</code>
            </li>
          ))}
          {!state.archive.length && <li className="muted">{t('paArchiveEmpty')}</li>}
        </ul>
      </section>

      {reviewSym && reviewCfg && (
        <div className="pa-modal-backdrop" role="presentation" onClick={() => setReviewSym(null)}>
          <div
            className="pa-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pa-review-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <h3 id="pa-review-title">
                {t('paReviewTitle')}: <code>{reviewSym}</code>
              </h3>
              <button type="button" className="archive-btn pa-modal-close" onClick={() => setReviewSym(null)}>
                ✕
              </button>
            </header>
            <p>
              <strong>{t('paColClass')}:</strong>{' '}
              {assetClassLabel(reviewCfg.assetClass, zh ? 'zh' : 'en')}
              {reviewCfg.assetClass === 'unmatched' && (
                <span className="pa-unmatched"> — {t('paNoGuess')}</span>
              )}
            </p>

            <label className="ao-field">
              <span>{t('paPerSymbolThreshold')}</span>
              <input
                type="number"
                step={0.01}
                min={0.01}
                inputMode="decimal"
                placeholder={`${state.globalThresholdPct}`}
                value={reviewCfg.thresholdPct ?? ''}
                onChange={(e) => {
                  const v = e.target.value
                  updateConfig(reviewSym, {
                    thresholdPct: v === '' ? null : Math.max(0.01, Number(v) || 0.01),
                  })
                }}
              />
            </label>

            <label className="ao-field">
              <span>{t('paNotes')}</span>
              <textarea
                rows={2}
                value={reviewCfg.notes}
                onChange={(e) => updateConfig(reviewSym, { notes: e.target.value })}
              />
            </label>

            <h4>{t('paSourceCatalog')}</h4>
            {reviewCfg.assetClass === 'unmatched' ? (
              <p className="muted">{t('paNoSourceCatalog')}</p>
            ) : (
              <ul className="pa-source-list">
                <li>
                  <label>
                    <input
                      type="radio"
                      name={`src-${reviewSym}`}
                      checked={!reviewCfg.sourceId}
                      onChange={() => updateConfig(reviewSym, { sourceId: null, needsReview: false })}
                    />
                    <span>
                      <strong>{t('paNoSource')}</strong>
                    </span>
                  </label>
                </li>
                {reviewSources.map((s) => (
                  <li key={s.id} className={reviewCfg.sourceId === s.id ? 'on' : ''}>
                    <label>
                      <input
                        type="radio"
                        name={`src-${reviewSym}`}
                        checked={reviewCfg.sourceId === s.id}
                        onChange={() =>
                          updateConfig(reviewSym, {
                            sourceId: s.id,
                            needsReview: false,
                            alarmDismissed: false,
                          })
                        }
                      />
                      <span>
                        <strong>
                          #{s.popularity} {zh ? s.nameZh : s.name}
                        </strong>
                        <span className="pa-kind"> · {kindLabel(s.kind, zh)}</span>
                        <br />
                        <span className="muted">{zh ? s.introZh : s.introEn}</span>
                        <br />
                        <span className="pa-src-meta">
                          API: {s.publicApi || (zh ? '無公開 API' : 'No public API')}
                          <br />
                          {zh ? '時段' : 'Hours'}: {s.sessionHours}
                          <br />
                          {zh ? '休盤' : 'Closed'}: {s.closedWhen}
                          <br />
                          {zh ? '週末/假期' : 'Weekend/holiday'}: {s.weekendHoliday}
                          <br />
                          {zh ? '收費' : 'Fees'}: {s.feeTier}
                          <br />
                          {zh ? '頻率' : 'Frequency'}: {s.quoteFrequency}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}

            <div className="pa-row-actions pa-modal-actions">
              <button
                type="button"
                className="archive-btn"
                onClick={() => {
                  const ac = classifyAsset(reviewSym)
                  updateConfig(reviewSym, {
                    assetClass: ac,
                    sourceId: suggestSourceId(reviewSym, ac),
                    needsReview: false,
                  })
                }}
              >
                {t('paResetSuggest')}
              </button>
              <button
                type="button"
                className="archive-btn primary-archive"
                onClick={() => {
                  updateConfig(reviewSym, { needsReview: false })
                  setReviewSym(null)
                  void refreshLiveSpreads(rows, {
                    ...state.configs,
                    [reviewSym]: { ...reviewCfg, needsReview: false },
                  })
                }}
              >
                {t('paSaveReview')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
