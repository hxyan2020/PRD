import {
  TRANSLATE_MAX_CHARS,
  isUnusableTranslation,
  lyricsNeedTranslation,
  localeRoot,
  translateProseDirect,
  translateLyricLines,
} from "../src/lyrics-translate.js";

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.end(JSON.stringify(body));
}

function parseBody(req) {
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body && typeof body === "object" ? body : null;
}

export function createTranslateHandler({ translate } = {}) {
  const runProse = translate?.prose || translateProseDirect;
  const runLines = translate?.lines || translateLyricLines;

  return async function handler(req, res) {
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
      res.end();
      return;
    }
    if (req.method !== "POST") {
      json(res, 405, { ok: false, error: "method", translated: "" });
      return;
    }
    const body = parseBody(req);
    if (!body) {
      json(res, 400, { ok: false, error: "unavailable", translated: "" });
      return;
    }
    const text = String(body.text || "").trim().slice(0, TRANSLATE_MAX_CHARS * 2);
    const locale = localeRoot(body.locale || "en");
    const mode = body.mode === "lyrics" ? "lyrics" : "prose";
    if (!text) {
      json(res, 400, { ok: false, error: "empty", translated: "" });
      return;
    }
    if (!lyricsNeedTranslation(text, locale)) {
      json(res, 200, { ok: true, needed: false, translated: text, source: "passthrough" });
      return;
    }

    try {
      if (mode === "lyrics") {
        const result = await runLines(text, locale, { cache: null });
        const joined = (result.translations || [])
          .map((line, index) => (line && String(line).trim()) || result.lines[index] || "")
          .join("\n")
          .trim();
        const usable = joined && !isUnusableTranslation(joined, text);
        json(res, 200, {
          ok: Boolean(usable),
          needed: true,
          translated: usable ? joined : "",
          source: "upstream",
        });
        return;
      }

      const result = await runProse(text, locale, { cache: null });
      const translated = String(result.translated || "").trim();
      const usable = translated && !isUnusableTranslation(translated, text) && translated !== text;
      json(res, 200, {
        ok: Boolean(usable),
        needed: true,
        translated: usable ? translated : "",
        source: "upstream",
      });
    } catch {
      json(res, 503, { ok: false, error: "unavailable", translated: "" });
    }
  };
}

export default createTranslateHandler();
