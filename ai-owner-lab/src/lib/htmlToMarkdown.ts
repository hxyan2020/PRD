import { sanitizeHtml } from './sanitizeHtml'

function cellText(el: Element): string {
  return (el.textContent || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\|/g, '\\|')
}

function tableToMarkdown(table: HTMLTableElement): string {
  const rows = [...table.querySelectorAll('tr')]
  if (!rows.length) return ''

  const matrix = rows.map((tr) =>
    [...tr.querySelectorAll('th, td')].map((cell) => cellText(cell)),
  )
  const colCount = Math.max(1, ...matrix.map((r) => r.length))
  const padded = matrix.map((row) => {
    const next = [...row]
    while (next.length < colCount) next.push('')
    return next
  })

  // GFM needs a header row — use first row (th or td) as the header.
  const head = padded[0] ?? Array.from({ length: colCount }, () => '')
  const body = padded.slice(1)
  return [
    `| ${head.join(' | ')} |`,
    `| ${head.map(() => '---').join(' | ')} |`,
    ...body.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n')
}

function inlineMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent || '').replace(/\u00a0/g, ' ')
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  const el = node as HTMLElement
  const tag = el.tagName.toLowerCase()
  const inner = [...el.childNodes].map(inlineMarkdown).join('')

  switch (tag) {
    case 'strong':
    case 'b':
      return inner.trim() ? `**${inner.trim()}**` : ''
    case 'em':
    case 'i':
      return inner.trim() ? `*${inner.trim()}*` : ''
    case 'code':
      return inner ? `\`${inner.replace(/`/g, '\\`')}\`` : ''
    case 'a': {
      const href = el.getAttribute('href') || ''
      const label = inner.trim() || href
      return href ? `[${label}](${href})` : label
    }
    case 'br':
      return '\n'
    case 'img': {
      const alt = el.getAttribute('alt') || 'image'
      const src = el.getAttribute('src') || ''
      return src ? `![${alt}](${src})` : ''
    }
    case 'span': {
      if (el.classList.contains('ownlab-formula')) {
        const latex = el.getAttribute('data-latex') || ''
        if (latex) return `$${latex}$`
      }
      return inner
    }
    default:
      return inner
  }
}

function blockMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = (node.textContent || '').replace(/\u00a0/g, ' ').trim()
    return t
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  const el = node as HTMLElement
  const tag = el.tagName.toLowerCase()

  if (tag === 'table') return tableToMarkdown(el as HTMLTableElement)

  if (tag === 'pre') {
    const code = el.querySelector('code')
    const lang =
      [...(code?.classList || [])]
        .find((c) => c.startsWith('language-'))
        ?.replace(/^language-/, '') ||
      code?.getAttribute('data-lang') ||
      el.getAttribute('data-lang') ||
      ''
    const body = (code?.textContent || el.textContent || '').replace(/\n$/, '')
    return `\n\`\`\`${lang}\n${body}\n\`\`\`\n`
  }

  if (tag === 'ul' || tag === 'ol') {
    const items = [...el.children].filter((c) => c.tagName.toLowerCase() === 'li')
    return (
      '\n' +
      items
        .map((li, i) => {
          const prefix = tag === 'ol' ? `${i + 1}. ` : '- '
          const text = [...li.childNodes].map(inlineMarkdown).join('').trim()
          return `${prefix}${text}`
        })
        .join('\n') +
      '\n'
    )
  }

  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1])
    const text = [...el.childNodes].map(inlineMarkdown).join('').trim()
    return text ? `\n${'#'.repeat(level)} ${text}\n` : ''
  }

  if (tag === 'blockquote') {
    const text = [...el.childNodes]
      .map(blockMarkdown)
      .join('')
      .trim()
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n')
    return text ? `\n${text}\n` : ''
  }

  if (tag === 'p' || tag === 'div' || tag === 'section') {
    // Nested tables/lists should still render as blocks.
    if (el.querySelector('table, pre, ul, ol')) {
      return [...el.childNodes].map(blockMarkdown).join('')
    }
    const text = [...el.childNodes].map(inlineMarkdown).join('').trim()
    return text ? `\n${text}\n` : ''
  }

  if (tag === 'br') return '\n'

  if (tag === 'hr') return '\n---\n'

  // Skip script/style
  if (tag === 'script' || tag === 'style') return ''

  return [...el.childNodes].map(blockMarkdown).join('')
}

/**
 * Convert OWNLAB note HTML (tables, lists, code, emphasis) to Markdown.
 * Used for clipboard plain text so tables paste cleanly into chat / agents.
 */
export function htmlToMarkdown(html: string): string {
  const raw = String(html || '').trim()
  if (!raw) return ''

  if (typeof document === 'undefined') {
    return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  }

  // Already looks like markdown (e.g. explanation fields) — keep as-is if no tags.
  if (!/<\/?[a-z][\s\S]*>/i.test(raw)) return raw.replace(/\*\*/g, '**')

  const prepared = document.createElement('div')
  prepared.innerHTML = raw
  for (const el of [...prepared.querySelectorAll('.ownlab-formula')]) {
    const latex = el.getAttribute('data-latex') || ''
    el.replaceWith(document.createTextNode(latex ? `$${latex}$` : el.textContent || ''))
  }

  const root = document.createElement('div')
  root.innerHTML = sanitizeHtml(prepared.innerHTML)
  const md = [...root.childNodes]
    .map(blockMarkdown)
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return md
}

/** True when the fragment includes a table we should prefer Markdown for. */
export function selectionHasTable(root: ParentNode): boolean {
  return Boolean(root.querySelector?.('table'))
}
