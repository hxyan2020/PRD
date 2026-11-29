export const SELECTION_EXCLUDE =
  ".menu-bar, .mast, .site-footer, .dock, .music-chat, .boot-screen, .profile-toast";

export const SELECTION_MIN_CHARS = 2;
export const SELECTION_MAX_CHARS = 280;

export function nodeIsExcluded(node) {
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  if (!el || typeof el.closest !== "function") return true;
  if (el.closest(SELECTION_EXCLUDE)) return true;
  if (!el.closest(".app")) return true;
  return false;
}

export function readPageSelection(getSelection = () => globalThis.getSelection?.()) {
  const selection = getSelection?.();
  if (!selection || selection.isCollapsed || selection.rangeCount < 1) {
    return { text: "", rect: null, allowed: false };
  }
  const text = String(selection.toString() || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SELECTION_MAX_CHARS);
  if (text.length < SELECTION_MIN_CHARS) {
    return { text: "", rect: null, allowed: false };
  }
  const range = selection.getRangeAt(0);
  if (nodeIsExcluded(range.commonAncestorContainer)) {
    return { text: "", rect: null, allowed: false };
  }
  const rect = range.getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) {
    return { text: "", rect: null, allowed: false };
  }
  return {
    text,
    rect: {
      top: rect.top,
      left: rect.left,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
    },
    allowed: true,
  };
}

export function selectionIconStyle(rect, viewport = globalThis) {
  if (!rect) return null;
  const vw = Number(viewport?.innerWidth || 0) || 360;
  const vh = Number(viewport?.innerHeight || 0) || 640;
  const size = 40;
  const gap = 8;
  let top = rect.top - size - gap;
  if (top < 8) top = rect.bottom + gap;
  let left = rect.left + rect.width / 2 - size / 2;
  left = Math.max(8, Math.min(left, vw - size - 8));
  top = Math.max(8, Math.min(top, vh - size - 8));
  return {
    position: "fixed",
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
    zIndex: 45,
  };
}

export function buildSelectionPrompt(text) {
  return `Explain this selected text from Canon’s listening archive, then suggest follow-up questions:\n\n"""${String(text || "").trim()}"""`;
}

export function parseExplainPayload(payload = {}) {
  const reply = String(payload.reply || "").trim();
  const followUps = Array.isArray(payload.followUps)
    ? payload.followUps.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 4)
    : [];
  return { reply, followUps };
}
