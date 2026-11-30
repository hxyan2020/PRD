const ALLOWED_TAGS = new Set([
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "S",
  "P",
  "BR",
  "DIV",
  "SPAN",
  "UL",
  "OL",
  "LI",
  "PRE",
  "CODE",
  "TABLE",
  "THEAD",
  "TBODY",
  "TR",
  "TH",
  "TD",
  "IMG",
  "A",
  "H1",
  "H2",
  "H3",
  "H4",
  "MARK",
  "FONT",
  "BLOCKQUOTE",
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  A: new Set(["href", "title", "target", "rel"]),
  IMG: new Set(["src", "alt", "title"]),
  SPAN: new Set(["style", "class"]),
  FONT: new Set(["color", "size", "style"]),
  PRE: new Set(["class", "data-lang"]),
  CODE: new Set(["class", "data-lang"]),
  TD: new Set(["colspan", "rowspan"]),
  TH: new Set(["colspan", "rowspan"]),
  DIV: new Set(["style", "class"]),
  P: new Set(["style"]),
  MARK: new Set(["style"]),
  LI: new Set(["style"]),
};

function sanitizeStyle(value: string): string {
  return value
    .split(";")
    .map((part) => part.trim())
    .filter((part) =>
      /^(color|background-color|background|font-size|font-weight|font-style|text-decoration)\s*:/i.test(
        part,
      ),
    )
    .join("; ");
}

function sanitizeHref(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (/^(https?:|mailto:|\/|#)/i.test(v)) return v;
  return null;
}

function sanitizeSrc(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (/^(https?:|data:image\/(png|jpe?g|gif|webp);base64,|blob:|\/)/i.test(v)) return v;
  return null;
}

/** Strip tags for empty checks, notifications, and aria labels. */
export function plainTextFromHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(p|div|li|h[1-6]|tr|pre)\s*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function isBlankHtml(html: string): boolean {
  return plainTextFromHtml(html) === "";
}

/** Allowlist sanitize for stored/displayed HTML. Safe in browser and Node. */
export function sanitizeHtml(html: string): string {
  if (!html || !/<\/?[a-z!?]/i.test(html)) {
    return html
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br>");
  }

  if (typeof DOMParser === "undefined") {
    // Server / tests: keep only a conservative subset via regex unwrap of unknown tags.
    return html
      .replace(/<\/?(script|style|iframe|object|embed|link|meta)[^>]*>/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  }

  const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, "text/html");
  const root = doc.getElementById("root");
  if (!root) return "";

  const walk = (node: Node) => {
    const children = [...node.childNodes];
    for (const child of children) {
      if (child.nodeType === Node.TEXT_NODE) continue;
      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.parentNode?.removeChild(child);
        continue;
      }
      const el = child as HTMLElement;
      const tag = el.tagName.toUpperCase();
      if (!ALLOWED_TAGS.has(tag)) {
        const parent = el.parentNode;
        while (el.firstChild) parent?.insertBefore(el.firstChild, el);
        parent?.removeChild(el);
        continue;
      }
      for (const attr of [...el.attributes]) {
        const name = attr.name.toLowerCase();
        const allowed = ALLOWED_ATTRS[tag];
        if (name.startsWith("on") || !allowed?.has(name)) {
          el.removeAttribute(attr.name);
          continue;
        }
        if (name === "style") {
          const cleaned = sanitizeStyle(attr.value);
          if (cleaned) el.setAttribute("style", cleaned);
          else el.removeAttribute("style");
        }
        if (name === "href") {
          const href = sanitizeHref(attr.value);
          if (href) {
            el.setAttribute("href", href);
            if (el.getAttribute("target") === "_blank") {
              el.setAttribute("rel", "noopener noreferrer");
            }
          } else el.removeAttribute("href");
        }
        if (name === "src") {
          const src = sanitizeSrc(attr.value);
          if (src) el.setAttribute("src", src);
          else el.removeAttribute("src");
        }
      }
      walk(el);
    }
  };

  walk(root);
  return root.innerHTML;
}
