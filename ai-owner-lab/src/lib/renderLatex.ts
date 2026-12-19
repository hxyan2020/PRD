import katex from 'katex'

const LATEX_COMMAND = /\\[a-zA-Z]+/
const TEX_SUB_OR_SUP = /[_^]\{[^}]+\}/
const MATH_DELIM = /\$\$[\s\S]+\$\$|\$[^$\n]+\$|\\\([\s\S]+\\\)|\\\[[\s\S]+\\\]/
const SKIP_TAGS = new Set(['PRE', 'CODE', 'SCRIPT', 'STYLE', 'TEXTAREA'])

/** True when a text run is a formula written in TeX/LaTeX markup. */
export function looksLikeLatexFormula(text: string): boolean {
  const raw = String(text || '').trim()
  if (!raw) return false
  if (MATH_DELIM.test(raw)) return true
  if (LATEX_COMMAND.test(raw)) return true
  if (TEX_SUB_OR_SUP.test(raw) && /[=+\-×≈]/.test(raw)) return true
  return false
}

function stripMathDelimiters(text: string): string {
  const t = text.trim()
  if (t.startsWith('$$') && t.endsWith('$$') && t.length >= 4) return t.slice(2, -2).trim()
  if (t.startsWith('$') && t.endsWith('$') && t.length >= 2) return t.slice(1, -1).trim()
  if (t.startsWith('\\(') && t.endsWith('\\)')) return t.slice(2, -2).trim()
  if (t.startsWith('\\[') && t.endsWith('\\]')) return t.slice(2, -2).trim()
  return t
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function renderOne(source: string, displayMode: boolean): string | null {
  const latex = stripMathDelimiters(source)
  if (!latex) return null
  try {
    const html = katex.renderToString(latex, {
      throwOnError: true,
      displayMode,
      strict: 'ignore',
      output: 'html',
      trust: false,
    })
    return `<span class="ownlab-formula${displayMode ? ' ownlab-formula-display' : ''}" data-latex="${escapeAttr(latex)}">${html}</span>`
  } catch {
    return null
  }
}

function renderTextNode(node: Text) {
  const raw = node.textContent || ''
  if (!looksLikeLatexFormula(raw)) return
  const parent = node.parentElement
  if (!parent || parent.closest('.ownlab-formula, .katex')) return
  if (SKIP_TAGS.has(parent.tagName) || parent.closest('pre, code')) return

  const displayMode =
    parent.tagName === 'P' && (parent.textContent || '').trim() === raw.trim()
  const html = renderOne(raw, displayMode)
  if (!html) return

  const wrap = document.createElement('span')
  wrap.innerHTML = html
  const rendered = wrap.firstElementChild
  if (rendered) node.replaceWith(rendered)
}

/**
 * Replace TeX/LaTeX formula source (`\frac{...}{...}`, `\times`, `$...$`)
 * with typeset math so notes/flashcards show the formula, not markup.
 */
export function renderLatexInElement(root: HTMLElement) {
  if (typeof document === 'undefined') return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)
  for (const node of nodes) renderTextNode(node)
}
