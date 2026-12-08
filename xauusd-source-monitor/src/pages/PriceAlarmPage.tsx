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
import { useLocale } from '../i18n/locale'

type LiveMap = Record<
  string,
  { mid: number | null; spreadPct: number | null; internalPct: number; error?: string; via?: string }
>

async function pullQuotePayload(apiUrl: string): Promise<unknown> {
  const trimmed = apiUrl.trim()
  if (!trimmed) throw new Error('API URL empty')

  // 1) Browser direct (works for same-LAN HTTP when desk is also HTTP, or CORS allows)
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

  // 2) Server proxy (public hosts only — LAN blocked)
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

  useEffect(() => {
    saveState(state)
  }, [state])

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
        // Flag yellow when internal spread already ≥ threshold at first accept / re-config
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
    // Same as hourly pull: identical priceTime vs last accepted → stale (not adopted)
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

  const refreshLiveSpreads = useCallback(async (targetRows: QuoteRow[], configs: Record<string, SymbolConfig>) => {
    setLiveBusy(true)
    const map: LiveMap = {}
    // Sequential with small concurrency to avoid hammering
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
        // Re-arm alarm if newly breached
        if (spreadPct != null) {
          const thr = thresholdFor(cfg, state.globalThresholdPct)
          if (spreadPct >= thr) {
            setState((prev) => {
              const c = prev.configs[r.symbol]
              if (!c || c.alarmDismissed) {
                // first breach after dismiss stays dismissed until new cycle — user asked: alarm until dismiss
                // If previously dismissed and still over, keep dismissed; if not dismissed, ensure flag
              }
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
  }, [zh, state.globalThresholdPct])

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

  const reviewCfg = reviewSym ? state.configs[reviewSym] : null
  const reviewSources = reviewCfg ? sourcesForClass(reviewCfg.assetClass) : []

  return (
    <div className="panel price-alarm-page">
      <header className="panel-head">
        <div>
          <p className="kicker">{t('paKicker')}</p>
          <h2>{t('paTitle')}</h2>
          <p className="muted">{t('paSub')}</p>
        </div>
        <div className="pa-head-actions">
          {alarmCount > 0 && (
            <span className="pa-alarm-badge" title={t('paActiveAlarms')}>
              {alarmCount}
            </span>
          )}
        </div>
      </header>

      {state.staleAlarm && !state.staleAlarmDismissed && (
        <div className="pa-banner pa-banner-stale" role="alert">
          <div>
            <strong>{t('paStaleTitle')}</strong>
            <p className="muted">{t('paStaleBody')}</p>
          </div>
          <div className="pa-banner-actions">
            <button type="button" className="archive-btn primary-archive" disabled={busy} onClick={() => void onForcePullRetry()}>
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

      <section className="pa-ingest cardish">
        <h3>{t('paIngestTitle')}</h3>
        <p className="muted pa-hint">{t('paIngestHint')}</p>
        <label className="ao-field">
          <span>{t('paApiUrl')}</span>
          <input
            value={state.apiUrl}
            onChange={(e) => setState((s) => ({ ...s, apiUrl: e.target.value }))}
            placeholder={SAMPLE_API_URL}
            spellCheck={false}
          />
        </label>
        <div className="pa-row-actions">
          <button type="button" className="archive-btn primary-archive" disabled={busy} onClick={() => void onPull()}>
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
              rows={8}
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
      </section>

      <section className="pa-filters">
        <input
          className="pa-search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('paSearchPh')}
        />
        <select
          className="ao-select"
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

      <div className="pa-table-wrap">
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
            {!filtered.length && (
              <tr>
                <td colSpan={9} className="muted">
                  {t('paEmpty')}
                </td>
              </tr>
            )}
            {filtered.map((r) => {
              const cfg = state.configs[r.symbol]
              const ac = cfg?.assetClass || classifyAsset(r.symbol)
              const src = findSource(cfg?.sourceId)
              const L = live[r.symbol]
              const thr = thresholdFor(cfg, state.globalThresholdPct)
              const over =
                !cfg?.alarmDismissed &&
                ((L?.spreadPct != null && L.spreadPct >= thr) ||
                  (L?.internalPct != null && L.internalPct >= thr))
              const yellow = cfg?.needsReview || over
              return (
                <tr
                  key={r.symbol}
                  className={[yellow ? 'pa-row-yellow' : '', over ? 'pa-row-alarm' : ''].filter(Boolean).join(' ')}
                >
                  <td>
                    <code>{r.symbol}</code>
                    {over && <span className="pa-dot" title={t('paAlarmActive')} />}
                  </td>
                  <td>
                    {ac === 'unmatched' ? (
                      <span className="pa-unmatched">{assetClassLabel(ac, zh ? 'zh' : 'en')}</span>
                    ) : (
                      assetClassLabel(ac, zh ? 'zh' : 'en')
                    )}
                  </td>
                  <td className="mono">
                    {r.bid} / {r.ask}
                  </td>
                  <td className="mono">{r.priceTimeLabel}</td>
                  <td>
                    {!cfg?.sourceId || ac === 'unmatched' ? (
                      <span className="pa-unmatched">{t('paNoSource')}</span>
                    ) : (
                      <span title={src ? (zh ? src.introZh : src.introEn) : ''}>
                        {src ? (zh ? src.nameZh : src.name) : cfg.sourceId}
                        {src && (
                          <span className="pa-kind"> · {kindLabel(src.kind, zh)}</span>
                        )}
                      </span>
                    )}
                  </td>
                  <td className="mono">{formatSpreadPct(L?.internalPct)}</td>
                  <td className="mono" title={L?.error || L?.via || ''}>
                    {L?.spreadPct != null ? formatSpreadPct(L.spreadPct) : L?.error ? '—' : '…'}
                    {L?.error && <span className="pa-live-err"> *</span>}
                  </td>
                  <td className="mono">{thr.toFixed(2)}%</td>
                  <td className="pa-actions-cell">
                    <button type="button" className="text-link" onClick={() => setReviewSym(r.symbol)}>
                      {t('paReview')}
                    </button>
                    {over && (
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => updateConfig(r.symbol, { alarmDismissed: true })}
                      >
                        {t('paDismiss')}
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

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
              <button type="button" className="archive-btn" onClick={() => setReviewSym(null)}>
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

            <div className="pa-row-actions">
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
