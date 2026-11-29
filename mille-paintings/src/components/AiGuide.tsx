import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../i18n/I18nContext'
import { ART_GUIDE_SYSTEM, chatCompletion, type ChatMessage } from '../lib/llm'
import './AiGuide.css'

type UiMessage = { id: string; role: 'user' | 'assistant'; content: string }

type SelectionCue = {
  text: string
  x: number
  y: number
}

function inChrome(node: Node | null): boolean {
  if (!node) return true
  const el = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement
  if (!el) return true
  return Boolean(el.closest('.site-header, .site-footer, .ai-guide, .ai-selection-cue, .fs-viewer'))
}

export function AiGuide() {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [messages, setMessages] = useState<UiMessage[]>([])
  const [selectionCue, setSelectionCue] = useState<SelectionCue | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const historyRef = useRef<ChatMessage[]>([])

  useEffect(() => {
    if (!open) return
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open, busy])

  useEffect(() => {
    const onSelection = () => {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setSelectionCue(null)
        return
      }
      const text = sel.toString().replace(/\s+/g, ' ').trim()
      if (text.length < 8 || text.length > 1200) {
        setSelectionCue(null)
        return
      }
      const anchor = sel.anchorNode
      const focus = sel.focusNode
      if (inChrome(anchor) || inChrome(focus)) {
        setSelectionCue(null)
        return
      }
      const range = sel.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      if (!rect.width && !rect.height) {
        setSelectionCue(null)
        return
      }
      setSelectionCue({
        text,
        x: Math.min(window.innerWidth - 56, Math.max(12, rect.right + 8)),
        y: Math.min(window.innerHeight - 56, Math.max(12, rect.top - 10)),
      })
    }

    const onScroll = () => setSelectionCue(null)
    document.addEventListener('selectionchange', onSelection)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('selectionchange', onSelection)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const send = async (raw: string, mode: 'chat' | 'selection' = 'chat') => {
    const text = raw.trim()
    if (!text || busy) return

    const userContent =
      mode === 'selection'
        ? `${t('aiSelectionPrompt')}\n\n"""${text}"""`
        : text

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: mode === 'selection' ? `${t('aiSelectionLabel')}: “${text.slice(0, 160)}${text.length > 160 ? '…' : ''}”` : text,
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setError('')
    setBusy(true)
    setOpen(true)
    setSelectionCue(null)

    const nextHistory: ChatMessage[] = [
      ...historyRef.current,
      { role: 'user', content: userContent },
    ]

    abortRef.current?.abort()
    const ac = new AbortController()
    abortRef.current = ac

    try {
      const reply = await chatCompletion(
        [
          {
            role: 'system',
            content: `${ART_GUIDE_SYSTEM}\nUI language code: ${lang}.`,
          },
          ...nextHistory.slice(-12),
        ],
        { signal: ac.signal },
      )
      historyRef.current = [...nextHistory, { role: 'assistant', content: reply }]
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', content: reply }])
    } catch (err) {
      if (ac.signal.aborted) return
      const message = err instanceof Error ? err.message : t('aiError')
      setError(message)
      // Roll back the pending user turn in history on failure.
      historyRef.current = historyRef.current
    } finally {
      if (abortRef.current === ac) abortRef.current = null
      setBusy(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(input, 'chat')
  }

  return (
    <>
      <button
        type="button"
        className={`ai-fab ${open ? 'open' : ''}`}
        aria-label={t('aiOpen')}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2.8 13.7 8l5.5.2-4.3 3.4L16.3 17 12 14.2 7.7 17l1.4-5.4L4.8 8.2 10.3 8z"
          />
          <circle cx="12" cy="19.4" r="1.3" fill="currentColor" />
        </svg>
      </button>

      {open
        ? createPortal(
            <div className="ai-panel" role="dialog" aria-label={t('aiTitle')} ref={panelRef}>
              <header className="ai-panel-head">
                <div>
                  <strong>{t('aiTitle')}</strong>
                  <p>{t('aiLede')}</p>
                </div>
                <button type="button" className="ai-close" onClick={() => setOpen(false)}>
                  {t('close')}
                </button>
              </header>

              <div className="ai-messages" ref={listRef}>
                {messages.length === 0 ? (
                  <p className="ai-empty">{t('aiEmpty')}</p>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className={`ai-bubble ${m.role}`}>
                      {m.content}
                    </div>
                  ))
                )}
                {busy ? <p className="ai-typing">{t('aiThinking')}</p> : null}
                {error ? <p className="ai-error">{error}</p> : null}
              </div>

              <form className="ai-composer" onSubmit={onSubmit}>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('aiPlaceholder')}
                  aria-label={t('aiPlaceholder')}
                  disabled={busy}
                />
                <button type="submit" className="btn primary" disabled={busy || !input.trim()}>
                  {t('aiSend')}
                </button>
              </form>
            </div>,
            document.body,
          )
        : null}

      {selectionCue && !open
        ? createPortal(
            <button
              type="button"
              className="ai-selection-cue"
              style={{ left: selectionCue.x, top: selectionCue.y }}
              aria-label={t('aiExplainSelection')}
              title={t('aiExplainSelection')}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void send(selectionCue.text, 'selection')}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 2.8 13.7 8l5.5.2-4.3 3.4L16.3 17 12 14.2 7.7 17l1.4-5.4L4.8 8.2 10.3 8z"
                />
              </svg>
            </button>,
            document.body,
          )
        : null}
    </>
  )
}
