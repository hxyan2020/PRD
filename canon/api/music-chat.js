import { MUSIC_CHAT_MAX_HISTORY, MUSIC_CHAT_MAX_MESSAGE, trimChatHistory } from "../src/music-chat.js";

const UA = "CanonMusicArchive/1.0 (https://github.com/hxyan2020/PRD; music chat)";

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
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

function openaiKey() {
  return String(process.env.OPENAI_API_KEY || process.env.OPENAI_AI_KEY || "").trim();
}

function systemPrompt(context, locale) {
  const lang = String(locale || "en").slice(0, 8);
  const bits = [];
  if (context?.name) bits.push(`Current recording: ${context.name}`);
  if (context?.singer && context.singer !== "—") bits.push(`Performer: ${context.singer}`);
  if (context?.band && context.band !== "—") bits.push(`Band: ${context.band}`);
  if (context?.composer && context.composer !== "—") bits.push(`Composer: ${context.composer}`);
  if (context?.genre) bits.push(`Genre: ${context.genre}`);
  if (context?.year) bits.push(`Year: ${context.year}`);
  return [
    "You are Canon’s music companion inside a listening archive of one thousand recordings.",
    "Answer only about music: songs, albums, artists, bands, composers, genres, eras, instruments, production, and listening culture.",
    "If asked about unrelated topics, briefly refuse and steer back to music.",
    "Keep replies concise (usually under 120 words), vivid, and accurate. Do not invent chart numbers or private facts.",
    `Reply in the user’s interface language when possible (locale code: ${lang}).`,
    bits.length ? `Listening context: ${bits.join("; ")}.` : "No specific track is open right now.",
  ].join(" ");
}

async function wikiSearch(query) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("action", "opensearch");
  url.searchParams.set("search", query);
  url.searchParams.set("limit", "5");
  url.searchParams.set("namespace", "0");
  url.searchParams.set("format", "json");
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.[1]) ? data[1] : [];
}

async function wikiSummary(title) {
  if (!title) return null;
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(String(title).replace(/ /g, "_"))}`;
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) return null;
  const data = await res.json();
  if (data?.type === "disambiguation" || !data?.extract) return null;
  return data;
}

function looksMusical(blob) {
  return /\b(song|single|album|band|singer|musician|composer|genre|music|recording|orchestra|rapper|dj)\b/i.test(
    blob
  );
}

function searchSeeds(message, context) {
  const cleaned = String(message || "")
    .replace(/[?!.,:;]+/g, " ")
    .replace(/\b(who|what|when|where|why|how|is|are|was|were|the|a|an|tell|me|about|please|can|you|explain)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const seeds = [
    context?.name && context?.singer ? `${context.name} ${context.singer}` : "",
    context?.band && context.band !== "—" ? context.band : "",
    cleaned,
    cleaned ? `${cleaned} music` : "",
    cleaned ? `${cleaned} band` : "",
    cleaned ? `${cleaned} song` : "",
    String(message || "").trim(),
  ];
  return [...new Set(seeds.filter(Boolean))];
}

async function groundedReply(message, context) {
  const seeds = searchSeeds(message, context);

  for (const seed of seeds) {
    const titles = await wikiSearch(seed);
    for (const title of titles) {
      if (/disambiguation/i.test(title)) continue;
      const summary = await wikiSummary(title);
      if (!summary?.extract) continue;
      const blob = `${summary.title} ${summary.description || ""} ${summary.extract}`;
      if (!looksMusical(blob) && !context?.name) continue;
      const extract = String(summary.extract).replace(/\s+/g, " ").trim();
      const clipped = extract.length > 420 ? `${extract.slice(0, 400).trim()}…` : extract;
      return `Here’s a short note on ${summary.title}: ${clipped}`;
    }
  }

  if (context?.name) {
    const who = [context.singer, context.band].filter((part) => part && part !== "—").join(" / ") || "its credited performers";
    return `${context.name} is filed in Canon with ${who}${context.genre ? ` under ${context.genre}` : ""}${
      context.year ? ` (${context.year})` : ""
    }. Ask me about the artist, genre, or a related recording.`;
  }

  return "I can talk about songs, bands, genres, eras, and the recordings in Canon. Try asking about an artist, a style like synth-pop, or the track you’re hearing.";
}

async function openaiReply({ message, history, context, locale }) {
  const key = openaiKey();
  if (!key) return null;
  const messages = [
    { role: "system", content: systemPrompt(context, locale) },
    ...trimChatHistory(history).map((item) => ({ role: item.role, content: item.content })),
    { role: "user", content: message },
  ];
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MUSIC_MODEL || "gpt-4o-mini",
      temperature: 0.6,
      max_tokens: 320,
      messages,
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) return null;
  const reply = String(payload?.choices?.[0]?.message?.content || "").trim();
  return reply || null;
}

export function createMusicChatHandler({ chat } = {}) {
  const replyWithModel = chat || openaiReply;

  return async function handler(req, res) {
    if (req.method !== "POST") {
      json(res, 405, { ok: false, error: "unavailable", reply: "" });
      return;
    }
    const body = parseBody(req);
    if (!body) {
      json(res, 400, { ok: false, error: "unavailable", reply: "" });
      return;
    }
    const message = String(body.message || "").trim().slice(0, MUSIC_CHAT_MAX_MESSAGE);
    if (!message) {
      json(res, 400, { ok: false, error: "empty", reply: "" });
      return;
    }
    const history = trimChatHistory(body.history).slice(0, MUSIC_CHAT_MAX_HISTORY);
    const context = body.context && typeof body.context === "object" ? body.context : null;
    const locale = String(body.locale || "en");

    try {
      const fromModel = await replyWithModel({ message, history, context, locale });
      if (fromModel) {
        json(res, 200, { ok: true, source: openaiKey() ? "openai" : "model", reply: fromModel });
        return;
      }
      const grounded = await groundedReply(message, context);
      json(res, 200, { ok: true, source: "encyclopedia", reply: grounded });
    } catch {
      try {
        const grounded = await groundedReply(message, context);
        json(res, 200, { ok: true, source: "encyclopedia", reply: grounded });
      } catch {
        json(res, 503, { ok: false, error: "unavailable", reply: "" });
      }
    }
  };
}

export default createMusicChatHandler();
