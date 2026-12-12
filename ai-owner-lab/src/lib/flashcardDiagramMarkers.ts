export type FlashcardDiagramKind =
  | 'build-once'
  | 'rolling'
  | 'blue-green'
  | 'canary'
  | 'multi-stage'

export type FlashcardContentSegment =
  | { type: 'html'; html: string }
  | { type: 'diagram'; kind: FlashcardDiagramKind }

const MARKER_RE = /\{\{fc-diagram:([a-z0-9-]+)\}\}/gi

const KINDS = new Set<string>([
  'build-once',
  'rolling',
  'blue-green',
  'canary',
  'multi-stage',
])

/** Split card text into HTML chunks and interactive diagram markers. */
export function splitFlashcardContent(content: string): FlashcardContentSegment[] {
  const segments: FlashcardContentSegment[] = []
  let last = 0
  const re = new RegExp(MARKER_RE.source, 'gi')
  let match: RegExpExecArray | null
  while ((match = re.exec(content))) {
    if (match.index > last) {
      segments.push({ type: 'html', html: content.slice(last, match.index) })
    }
    const kind = match[1]!.toLowerCase()
    if (KINDS.has(kind)) {
      segments.push({ type: 'diagram', kind: kind as FlashcardDiagramKind })
    } else {
      segments.push({ type: 'html', html: match[0] })
    }
    last = match.index + match[0].length
  }
  if (last < content.length) {
    segments.push({ type: 'html', html: content.slice(last) })
  }
  if (!segments.length) segments.push({ type: 'html', html: content })
  return segments
}

export function diagramMarker(kind: FlashcardDiagramKind): string {
  return `{{fc-diagram:${kind}}}`
}
