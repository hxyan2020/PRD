import { useEffect, useId, useMemo, useRef } from 'react'
import { toFlashcardDisplayHtml } from '../lib/flashcardRichText'
import { renderLatexInElement } from '../lib/renderLatex'
import { splitFlashcardContent } from '../lib/flashcardDiagramMarkers'
import { FlashcardDiagram } from './flashcardDiagrams/FlashcardDiagram'

type Props = {
  content: string
  className?: string
}

let mermaidReady: Promise<typeof import('mermaid').default> | null = null

const MERMAID_FONT =
  'Figtree, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif'

async function loadMermaid() {
  if (!mermaidReady) {
    mermaidReady = import('mermaid').then((mod) => {
      const mermaid = mod.default
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'neutral',
        // Explicit font — `inherit` mis-measures labels and clips node text on mobile.
        fontFamily: MERMAID_FONT,
        themeVariables: {
          fontFamily: MERMAID_FONT,
          fontSize: '15px',
        },
        flowchart: {
          htmlLabels: true,
          // Keep natural diagram size; host scrolls instead of squeezing labels.
          useMaxWidth: false,
          padding: 14,
          wrappingWidth: 200,
          nodeSpacing: 36,
          rankSpacing: 42,
        },
      })
      return mermaid
    })
  }
  return mermaidReady
}

function codeElementToPlainText(el: HTMLElement): string {
  return (el.textContent || '').replace(/\u00a0/g, ' ')
}

/** Expand foreignObject / rect when Mermaid under-sizes a label (common with CJK + EN). */
function unclipMermaidLabels(svgRoot: HTMLElement) {
  const svg = svgRoot.querySelector('svg')
  if (!svg) return

  const nodes = [...svg.querySelectorAll('g.node')] as SVGGElement[]
  for (const node of nodes) {
    const fo = node.querySelector('foreignObject')
    const labelDiv = fo?.querySelector('div') as HTMLElement | null
    const shape = node.querySelector('rect, polygon') as SVGGeometryElement | null
    if (!fo || !labelDiv) continue

    const neededW = Math.ceil(Math.max(labelDiv.scrollWidth, labelDiv.offsetWidth)) + 18
    const neededH = Math.ceil(Math.max(labelDiv.scrollHeight, labelDiv.offsetHeight)) + 14
    const curW = Number.parseFloat(fo.getAttribute('width') || '0') || 0
    const curH = Number.parseFloat(fo.getAttribute('height') || '0') || 0
    const nextW = Math.max(curW, neededW)
    const nextH = Math.max(curH, neededH)
    if (nextW > curW) fo.setAttribute('width', String(nextW))
    if (nextH > curH) fo.setAttribute('height', String(nextH))

    if (shape && shape.tagName.toLowerCase() === 'rect') {
      const rect = shape as SVGRectElement
      const x = Number.parseFloat(rect.getAttribute('x') || '0') || 0
      const y = Number.parseFloat(rect.getAttribute('y') || '0') || 0
      const rw = Number.parseFloat(rect.getAttribute('width') || '0') || 0
      const rh = Number.parseFloat(rect.getAttribute('height') || '0') || 0
      if (nextW > rw) {
        const grow = nextW - rw
        rect.setAttribute('width', String(nextW))
        rect.setAttribute('x', String(x - grow / 2))
        const fox = Number.parseFloat(fo.getAttribute('x') || '0') || 0
        fo.setAttribute('x', String(fox - grow / 2))
      }
      if (nextH > rh) {
        const grow = nextH - rh
        rect.setAttribute('height', String(nextH))
        rect.setAttribute('y', String(y - grow / 2))
        const foy = Number.parseFloat(fo.getAttribute('y') || '0') || 0
        fo.setAttribute('y', String(foy - grow / 2))
      }
    }
  }

  try {
    const box = svg.getBBox()
    if (box.width > 0 && box.height > 0) {
      const pad = 8
      svg.setAttribute(
        'viewBox',
        `${box.x - pad} ${box.y - pad} ${box.width + pad * 2} ${box.height + pad * 2}`,
      )
      svg.removeAttribute('width')
      svg.removeAttribute('height')
      svg.style.width = `${Math.ceil(box.width + pad * 2)}px`
      svg.style.height = `${Math.ceil(box.height + pad * 2)}px`
      svg.style.maxWidth = 'none'
    }
  } catch {
    /* getBBox can throw if SVG is not rendered yet */
  }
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
      // Two rAF ticks so layout/fonts settle before measuring labels.
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            unclipMermaidLabels(renderTarget)
            resolve()
          })
        })
      })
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
    renderLatexInElement(root)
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
