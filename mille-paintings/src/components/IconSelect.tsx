import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import './IconSelect.css'

export type IconSelectOption = {
  value: string
  label: string
  icon?: ReactNode
}

export function IconSelect({
  value,
  options,
  onChange,
  label,
  ariaLabel,
}: {
  value: string
  options: IconSelectOption[]
  onChange: (value: string) => void
  /** Visible field caption rendered above the control when provided. */
  label?: string
  ariaLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const current = options.find((o) => o.value === value) || options[0]

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    if (!open || !rootRef.current) return
    rootRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [open])

  return (
    <div className={`icon-select ${open ? 'open' : ''}`} ref={rootRef}>
      {label ? <span className="icon-select-caption">{label}</span> : null}
      <button
        type="button"
        className="icon-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel || label}
        onClick={() => setOpen((v) => !v)}
      >
        {current?.icon ? <span className="icon-select-icon">{current.icon}</span> : null}
        <span className="icon-select-label">{current?.label || value}</span>
        <span className="icon-select-caret" aria-hidden="true" />
      </button>
      {open ? (
        <ul className="icon-select-menu" role="listbox" id={listId} aria-label={ariaLabel || label}>
          {options.map((opt) => (
            <li key={opt.value} role="option" aria-selected={opt.value === value}>
              <button
                type="button"
                className={opt.value === value ? 'active' : ''}
                onClick={() => {
                  onChange(opt.value)
                  setOpen(false)
                }}
              >
                {opt.icon ? <span className="icon-select-icon">{opt.icon}</span> : null}
                <span>{opt.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
