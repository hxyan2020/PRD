import {
  htmlHasImage,
  htmlHasTableOrCode,
  htmlToPlainText,
  renderNoteHtml,
  sanitizeHtml,
} from './sanitizeHtml'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function looksLikeHtml(text: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(text)
}

/** Light markdown → HTML for plain seed / pasted text (bold, bullets, paragraphs). */
export function plainFlashcardToHtml(text: string): string {
  const normalized = text.replace(/\r\n?/g, '\n').trim()
  if (!normalized) return '<p><br></p>'

  const blocks = normalized.split(/\n{2,}/)
  const html = blocks
    .map((block) => {
      const lines = block.split('\n')
      const bulletLines = lines.filter((line) => /^[-*]\s+/.test(line.trim()))
      if (bulletLines.length === lines.length && lines.length > 0) {
        const items = lines
          .map((line) => {
            const body = escapeHtml(line.trim().replace(/^[-*]\s+/, ''))
            return `<li>${formatInlineMarkdown(body)}</li>`
          })
          .join('')
        return `<ul>${items}</ul>`
      }
      const numbered = lines.filter((line) => /^\d+\.\s+/.test(line.trim()))
      if (numbered.length === lines.length && lines.length > 0) {
        const items = lines
          .map((line) => {
            const body = escapeHtml(line.trim().replace(/^\d+\.\s+/, ''))
            return `<li>${formatInlineMarkdown(body)}</li>`
          })
          .join('')
        return `<ol>${items}</ol>`
      }
      const withBreaks = escapeHtml(block).replace(/\n/g, '<br/>')
      return `<p>${formatInlineMarkdown(withBreaks)}</p>`
    })
    .join('')

  return sanitizeHtml(html)
}

function formatInlineMarkdown(escaped: string): string {
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*]+)\*(?=[\s).,]|$)/g, '$1<em>$2</em>')
}

/** HTML suitable for RichTextEditor (seed plain text or stored HTML). */
export function toFlashcardEditorHtml(text: string): string {
  if (!text.trim()) return '<p><br></p>'
  if (looksLikeHtml(text)) return sanitizeHtml(text)
  return plainFlashcardToHtml(text)
}

/** Display HTML for the card face (keeps tables, images, code/mermaid, bold, lists). */
export function toFlashcardDisplayHtml(text: string): string {
  if (!text.trim()) return ''
  if (looksLikeHtml(text)) return renderNoteHtml(text)
  return renderNoteHtml(plainFlashcardToHtml(text))
}

export function isBlankFlashcardContent(text: string): boolean {
  if (htmlHasImage(text) || htmlHasTableOrCode(text)) return false
  return !htmlToPlainText(looksLikeHtml(text) ? text : plainFlashcardToHtml(text))
}

export function flashcardPlainTitle(text: string, max = 72): string {
  const plain = htmlToPlainText(looksLikeHtml(text) ? text : text)
  return plain.slice(0, max)
}
