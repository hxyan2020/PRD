import { useEffect, useId, useMemo, useRef } from 'react'
import { toFlashcardDisplayHtml } from '../lib/flashcardRichText'
import { splitFlashcardContent } from '../lib/flashcardDiagramMarkers'
import { FlashcardDiagram } from './flashcardDiagrams/FlashcardDiagram'

type Props = {
  content: string
  className?: string
}

let mermaidReady: Promise<typeof import('mermaid').default> | null = null

async function loadMermaid() {
  if (!mermaidReady) {
    mermaidReady = import('mermaid').then((mod) => {
      const mermaid = mod.default
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'neutral',
        fontFamily: 'inherit',
      })
      return mermaid
    })
  }
  return mermaidReady
}

function codeElementToPlainText(el: HTMLElement): string {
  return (el.textContent || '').replace(/\u00a0/g, ' ')
}

async function renderMermaidBlocks(root: HTMLElement, runId: string) {
  const blocks = [
    ...root.querySelectorAll('pre.language-mermaid, pre[data-lang="mermaid"]'),
  ] as HTMLElement[]
  if (!blocks.length) return

  const mermaid = await loadMermaid()
  let i = 0
  for (const pre of blocks) {
    if (pre.dataset.mermaidRendered === '1') continue
    const source = codeElementToPlainText(
      (pre.querySelector('code') as HTMLElement | null) || pre,
    ).trim()
    if (!source) continue

    const host = document.createElement('div')
    host.className = 'flashcard-mermaid'
    host.setAttribute('role', 'img')
    host.setAttribute('aria-label', 'Mermaid diagram')
    const renderTarget = document.createElement('div')
    const id = `fc-mmd-${runId}-${i}`
    i += 1
    host.appendChild(renderTarget)
    pre.dataset.mermaidRendered = '1'
    pre.replaceWith(host)

    try {
      const { svg } = await mermaid.render(id, source)
      renderTarget.innerHTML = svg
    } catch (err) {
      const fallback = document.createElement('pre')
      fallback.className = 'flashcard-mermaid-error notebook-code-block language-mermaid'
      fallback.setAttribute('data-lang', 'mermaid')
      fallback.textContent =
        err instanceof Error ? `Mermaid error: ${err.message}` : 'Mermaid render failed'
      host.replaceWith(fallback)
    }
  }
}

function wrapWideTables(root: HTMLElement) {
  const tables = [...root.querySelectorAll('table.notebook-table')] as HTMLTableElement[]
  for (const table of tables) {
    if (table.parentElement?.classList.contains('flashcard-table-scroll')) continue
    const shell = document.createElement('div')
    shell.className = 'flashcard-table-scroll'
    table.replaceWith(shell)
    shell.appendChild(table)
  }
}

function HtmlChunk({ html, runId }: { html: string; runId: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const display = useMemo(() => toFlashcardDisplayHtml(html), [html])

  useEffect(() => {
    const root = ref.current
    if (!root || !display) return
    wrapWideTables(root)
    let cancelled = false
    void (async () => {
      await renderMermaidBlocks(root, runId)
      if (cancelled) return
      wrapWideTables(root)
    })()
    return () => {
      cancelled = true
    }
  }, [display, runId])

  if (!display) return null
  return (
    <div
      ref={ref}
      className="flashcard-html-chunk"
      dangerouslySetInnerHTML={{ __html: display }}
    />
  )
}

export function FlashcardRichBody({ content, className }: Props) {
  const runId = useId().replace(/:/g, '')
  const segments = useMemo(() => splitFlashcardContent(content), [content])

  return (
    <div
      className={`flashcard-rich-body notebook-rich${className ? ` ${className}` : ''}`}
    >
      {segments.map((seg, index) =>
        seg.type === 'diagram' ? (
          <FlashcardDiagram key={`d-${seg.kind}-${index}`} kind={seg.kind} />
        ) : (
          <HtmlChunk key={`h-${index}`} html={seg.html} runId={`${runId}-${index}`} />
        ),
      )}
    </div>
  )
}
