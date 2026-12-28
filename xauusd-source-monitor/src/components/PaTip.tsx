import {
  useCallback,
  useEffect,
  useState,
  type FocusEvent,
  type MouseEventHandler,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

type TipState = {
  id: string
  text: string
  x: number
  y: number
  pinned: boolean
}

type TipExtra = {
  className?: string
  onClick?: MouseEventHandler<HTMLElement>
  onDoubleClick?: MouseEventHandler<HTMLElement>
}

export type PaTipBind = {
  className: string
  'data-pa-tip-id': string
  title: string
  onMouseEnter: MouseEventHandler<HTMLElement>
  onMouseLeave: MouseEventHandler<HTMLElement>
  onFocus: (e: FocusEvent<HTMLElement>) => void
  onBlur: () => void
  onClick: MouseEventHandler<HTMLElement>
  onDoubleClick?: MouseEventHandler<HTMLElement>
}

export type PaTipCtl = {
  openId: string | null
  bind: (id: string, text: string, extra?: TipExtra) => PaTipBind
  layer: ReactNode
}

function placeFromEl(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const x = Math.min(window.innerWidth - 16, Math.max(16, r.left + r.width / 2))
  const y = Math.min(window.innerHeight - 12, r.bottom + 8)
  return { x, y }
}

/** Hover / focus / click tooltips via a fixed portal (works inside overflow tables). */
export function usePaTip(): PaTipCtl {
  const [tip, setTip] = useState<TipState | null>(null)

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      const t = e.target
      if (!(t instanceof Element)) return
      if (t.closest('[data-pa-tip-id]')) return
      setTip(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTip(null)
    }
    const onScroll = () => {
      setTip((cur) => (cur && !cur.pinned ? null : cur))
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [])

  const bind = useCallback((id: string, text: string, extra?: TipExtra): PaTipBind => {
    return {
      className: [extra?.className, 'pa-has-tip'].filter(Boolean).join(' '),
      'data-pa-tip-id': id,
      // Native title as fallback; custom layer handles hover/click UX.
      // Do not set aria-label — it would replace the visible button name.
      title: text,
      onMouseEnter: (e) => {
        const el = e.currentTarget
        if (!(el instanceof HTMLElement)) return
        const { x, y } = placeFromEl(el)
        // Hovering another control replaces any previous (including pinned) tip.
        setTip((cur) => ({
          id,
          text,
          x,
          y,
          pinned: Boolean(cur?.pinned && cur.id === id),
        }))
      },
      onMouseLeave: () => {
        setTip((cur) => (cur && cur.id === id && !cur.pinned ? null : cur))
      },
      onFocus: (e) => {
        const el = e.currentTarget
        if (!(el instanceof HTMLElement)) return
        const { x, y } = placeFromEl(el)
        setTip({ id, text, x, y, pinned: false })
      },
      onBlur: () => {
        setTip((cur) => (cur && cur.id === id && !cur.pinned ? null : cur))
      },
      onClick: (e) => {
        const el = e.currentTarget
        const pos = el instanceof HTMLElement ? placeFromEl(el) : { x: 16, y: 16 }
        setTip((cur) => {
          if (cur?.id === id && cur.pinned) return null
          return { id, text, x: pos.x, y: pos.y, pinned: true }
        })
        extra?.onClick?.(e)
      },
      onDoubleClick: extra?.onDoubleClick,
    }
  }, [])

  const layer =
    tip && typeof document !== 'undefined'
      ? createPortal(
          <div className="pa-tip-layer" role="tooltip" style={{ left: tip.x, top: tip.y }}>
            {tip.text}
          </div>,
          document.body,
        )
      : null

  return { openId: tip?.id ?? null, bind, layer }
}
