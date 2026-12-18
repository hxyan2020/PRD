const FAB_POS_KEY = 'ownlab-flashcard-jot-fab-pos'
const EDGE_PAD = 8

export type JotFabPos = { left: number; top: number }

export function loadJotFabPos(): JotFabPos | null {
  try {
    const raw = localStorage.getItem(FAB_POS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<JotFabPos>
    if (
      typeof parsed.left !== 'number' ||
      typeof parsed.top !== 'number' ||
      !Number.isFinite(parsed.left) ||
      !Number.isFinite(parsed.top)
    ) {
      return null
    }
    return { left: parsed.left, top: parsed.top }
  } catch {
    return null
  }
}

export function saveJotFabPos(pos: JotFabPos): void {
  try {
    localStorage.setItem(FAB_POS_KEY, JSON.stringify(pos))
  } catch {
    /* ignore quota / private mode */
  }
}

export function clampJotFabPos(
  left: number,
  top: number,
  fabWidth: number,
  fabHeight: number,
): JotFabPos {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const safeL = EDGE_PAD
  const safeT = EDGE_PAD
  const safeR = Math.max(EDGE_PAD, vw - fabWidth - EDGE_PAD)
  const safeB = Math.max(EDGE_PAD, vh - fabHeight - EDGE_PAD)
  return {
    left: Math.min(safeR, Math.max(safeL, left)),
    top: Math.min(safeB, Math.max(safeT, top)),
  }
}
