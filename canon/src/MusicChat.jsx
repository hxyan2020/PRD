import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "./I18n.jsx";
import { chatContextFromTrack, sendMusicChat } from "./music-chat.js";

const SUGGESTION_KEYS = ["chatSuggestArtist", "chatSuggestGenre", "chatSuggestTrack"];

export default function MusicChat({ track = null }) {
  const { locale, t } = useI18n();
  const panelId = useId();
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy, open]);

  async function ask(text) {
    const message = String(text || "").trim();
    if (!message || busy) return;
    setError("");
    setDraft("");
    const history = messages;
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setBusy(true);
    try {
      const result = await sendMusicChat({
        message,
        history,
        context: chatContextFromTrack(track),
        locale,
      });
      if (!result.ok || !result.reply) {
        setError(t("chatError"));
        return;
      }
      setMessages((prev) => [...prev, { role: "assistant", content: result.reply }]);
    } catch {
      setError(t("chatError"));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    void ask(draft);
  }

  return (
    <div className={`music-chat ${open ? "is-open" : ""}`}>
      {open ? (
        <section className="music-chat-panel" id={panelId} aria-label={t("chatTitle")}>
          <header className="music-chat-head">
            <div>
              <p className="music-chat-eyebrow">{t("chatEyebrow")}</p>
              <h2>{t("chatTitle")}</h2>
              <p className="music-chat-lead">{t("chatLead")}</p>
            </div>
            <button type="button" className="music-chat-close" onClick={() => setOpen(false)}>
              {t("close")}
            </button>
          </header>

          <div className="music-chat-messages" ref={listRef} role="log" aria-live="polite">
            {messages.length === 0 ? (
              <div className="music-chat-empty">
                <p>{t("chatWelcome")}</p>
                <div className="music-chat-suggestions">
                  {SUGGESTION_KEYS.map((key) => (
                    <button key={key} type="button" onClick={() => void ask(t(key))} disabled={busy}>
                      {t(key)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((item, index) => (
                <p key={`${item.role}-${index}`} className={`music-chat-bubble is-${item.role}`}>
                  {item.content}
                </p>
              ))
            )}
            {busy ? <p className="music-chat-bubble is-assistant is-pending">{t("chatThinking")}</p> : null}
            {error ? (
              <p className="music-chat-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <form className="music-chat-form" onSubmit={onSubmit}>
            <label className="visually-hidden" htmlFor={`${panelId}-input`}>
              {t("chatPlaceholder")}
            </label>
            <input
              id={`${panelId}-input`}
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t("chatPlaceholder")}
              maxLength={500}
              disabled={busy}
              autoComplete="off"
            />
            <button type="submit" disabled={busy || !draft.trim()}>
              {t("chatSend")}
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        className="music-chat-fab"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? t("chatClose") : t("chatOpen")}
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          {open ? (
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              d="M6 6l12 12M18 6L6 18"
            />
          ) : (
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10l-5 4v-4H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
            />
          )}
        </svg>
      </button>
    </div>
  );
}
