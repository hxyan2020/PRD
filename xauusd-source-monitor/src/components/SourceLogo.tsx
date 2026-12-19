import { useState } from 'react'
import { sourceLogoUrl } from '../engine/priceAlarm/quoteSources'

function initials(name: string): string {
  const parts = name.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function SourceLogo(props: {
  sourceId?: string | null
  name: string
  size?: number
  className?: string
}) {
  const size = props.size ?? 18
  const url = sourceLogoUrl(props.sourceId, Math.max(64, size * 2))
  const [failed, setFailed] = useState(false)
  const className = ['pa-src-logo', props.className].filter(Boolean).join(' ')

  if (!url || failed) {
    return (
      <span
        className={`${className} pa-src-logo-fallback`}
        style={{ width: size, height: size, fontSize: Math.max(9, size * 0.45) }}
        aria-hidden
        title={props.name}
      >
        {initials(props.name)}
      </span>
    )
  }

  return (
    <img
      className={className}
      src={url}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      title={props.name}
      onError={() => setFailed(true)}
    />
  )
}
