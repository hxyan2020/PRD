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

/**
 * Decode HTML character references. Repeats until stable so previously
 * double-escaped values like `&amp;amp;nbsp;` repair cleanly.
 */
export function decodeHtmlEntities(text: string): string {
  if (!text) return "";
  let cur = text;
  for (let i = 0; i < 8; i++) {
    const next = cur
      .replace(/&nbsp;/gi, "\u00A0")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&#x([0-9a-f]+);/gi, (match, hex: string) => {
        const code = parseInt(hex, 16);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      })
      .replace(/&#(\d+);/g, (match, num: string) => {
        const code = Number(num);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      });
    if (next === cur) break;
    cur = next;
  }
  return cur;
}

/** Strip tags for empty checks, notifications, and aria labels. */
export function plainTextFromHtml(html: string): string {
  if (!html) return "";
  return decodeHtmlEntities(
    html
      .replace(/<\s*br\s*\/?>/gi, "\n")
      .replace(/<\/\s*(p|div|li|h[1-6]|tr|pre)\s*>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function isBlankHtml(html: string): boolean {
  return plainTextFromHtml(html) === "";
}

export type ExtractedRichImage = { src: string; alt: string };

/**
 * Pull `<img>` tags out of HTML so card snippets can show them in one
 * horizontal row of equal thumbs while leaving the text body intact.
 */
export function extractImagesFromHtml(html: string): {
  html: string;
  images: ExtractedRichImage[];
} {
  if (!html) return { html: "", images: [] };
  const images: ExtractedRichImage[] = [];
  const without = html.replace(/<img\b[^>]*>/gi, (tag) => {
    const srcMatch = tag.match(/\bsrc\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const altMatch = tag.match(/\balt\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const rawSrc = srcMatch?.[2] ?? srcMatch?.[3] ?? srcMatch?.[4] ?? "";
    const src = sanitizeSrc(rawSrc);
    if (src) {
      const rawAlt = altMatch?.[2] ?? altMatch?.[3] ?? altMatch?.[4] ?? "";
      images.push({ src, alt: decodeHtmlEntities(rawAlt) });
    }
    return "";
  });
  // Drop empty paragraphs / wrappers left behind by removed images.
  const cleaned = without
    .replace(/<(p|div|span)(\s[^>]*)?>\s*(<br\s*\/?>)?\s*<\/\1>/gi, "")
    .replace(/(<br\s*\/?>\s*){2,}/gi, "<br>")
    .trim();
  return { html: cleaned, images };
}

function escapePlainTextAsHtml(text: string): string {
  return decodeHtmlEntities(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
}

/** Allowlist sanitize for stored/displayed HTML. Safe in browser and Node. */
export function sanitizeHtml(html: string): string {
  if (!html) return "";

  // contentEditable often yields `text&nbsp;` with no tags. Escaping `&` without
  // decoding first turns that into `&amp;nbsp;` and compounds on every save.
  if (!/<\/?[a-z!?]/i.test(html)) {
    return escapePlainTextAsHtml(html);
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
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? "";
        const decoded = decodeHtmlEntities(text);
        if (decoded !== text) child.textContent = decoded;
        continue;
      }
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
