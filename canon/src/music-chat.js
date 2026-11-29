export const MUSIC_CHAT_PATH = "/api/music-chat";
export const MUSIC_CHAT_MAX_MESSAGE = 500;
export const MUSIC_CHAT_MAX_HISTORY = 12;

export function trimChatHistory(messages = []) {
  const cleaned = (Array.isArray(messages) ? messages : [])
    .map((item) => ({
      role: item?.role === "assistant" ? "assistant" : "user",
      content: String(item?.content || "").trim(),
    }))
    .filter((item) => item.content);
  return cleaned.slice(-MUSIC_CHAT_MAX_HISTORY);
}

export function chatContextFromTrack(track) {
  if (!track) return null;
  return {
    name: String(track.name || "").trim(),
    singer: String(track.singer || "").trim(),
    band: String(track.band || "").trim(),
    composer: String(track.composer || "").trim(),
    genre: String(track.genre || "").trim(),
    year: track.year || "",
  };
}

export async function sendMusicChat({
  message,
  history = [],
  context = null,
  locale = "en",
  mode = "chat",
  selectedText = "",
  fetchFn = fetch,
} = {}) {
  const text = String(message || "").trim().slice(0, MUSIC_CHAT_MAX_MESSAGE);
  if (!text) return { ok: false, error: "empty", reply: "", followUps: [] };
  const response = await fetchFn(MUSIC_CHAT_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      message: text,
      history: trimChatHistory(history),
      context,
      locale,
      mode: mode === "explain" ? "explain" : "chat",
      selectedText: String(selectedText || "").trim().slice(0, MUSIC_CHAT_MAX_MESSAGE),
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload?.ok) {
    return {
      ok: false,
      error: payload?.error || "unavailable",
      reply: String(payload?.reply || ""),
      followUps: [],
    };
  }
  return {
    ok: true,
    error: "",
    reply: String(payload.reply || "").trim(),
    followUps: Array.isArray(payload.followUps)
      ? payload.followUps.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 4)
      : [],
    source: payload.source || "",
  };
}
