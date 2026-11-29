import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "./I18n.jsx";
import { chatContextFromTrack, sendMusicChat } from "./music-chat.js";
import {
  buildSelectionPrompt,
  parseExplainPayload,
  readPageSelection,
  selectionIconStyle,
} from "./selection-chat.js";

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
  const [followUps, setFollowUps] = useState([]);
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy, open, followUps]);

  useEffect(() => {
    function refreshSelection() {
      const next = readPageSelection();
      if (!next.allowed) {
        setSelection(null);
        return;
      }
      setSelection({
        text: next.text,
        style: selectionIconStyle(next.rect),
      });
    }

    function onPointerDown(event) {
      if (event.target?.closest?.(".selection-ai-icon, .music-chat")) return;
      // Keep icon until the next selectionchange / mouseup unless the user clicks elsewhere.
      window.setTimeout(() => {
        const next = readPageSelection();
        if (!next.allowed) setSelection(null);
      }, 0);
    }

    document.addEventListener("selectionchange", refreshSelection);
    document.addEventListener("mouseup", refreshSelection);
    document.addEventListener("keyup", refreshSelection);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", refreshSelection, true);
    window.addEventListener("resize", refreshSelection);
    return () => {
      document.removeEventListener("selectionchange", refreshSelection);
      document.removeEventListener("mouseup", refreshSelection);
      document.removeEventListener("keyup", refreshSelection);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", refreshSelection, true);
      window.removeEventListener("resize", refreshSelection);
    };
  }, []);

  async function ask(text, { mode = "chat", selectedText = "" } = {}) {
    const message = String(text || "").trim();
    if (!message || busy) return;
    setError("");
    setDraft("");
    setFollowUps([]);
    setOpen(true);
    const history = messages;
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setBusy(true);
    try {
      const result = await sendMusicChat({
        message,
        history,
        context: chatContextFromTrack(track),
        locale,
        mode,
        selectedText,
      });
      if (!result.ok || !result.reply) {
        setError(t("chatError"));
        return;
      }
      const parsed = parseExplainPayload(result);
      setMessages((prev) => [...prev, { role: "assistant", content: parsed.reply }]);
      setFollowUps(parsed.followUps);
    } catch {
      setError(t("chatError"));
    } finally {
      setBusy(false);
    }
  }

  async function explainSelection() {
    if (!selection?.text || busy) return;
    const selectedText = selection.text;
    setSelection(null);
    window.getSelection?.()?.removeAllRanges?.();
    await ask(buildSelectionPrompt(selectedText), { mode: "explain", selectedText });
  }

  function onSubmit(event) {
    event.preventDefault();
    void ask(draft);
  }

  const iconStyle = selection?.style || null;

  return (
    <>
      {iconStyle ? (
        <button
          type="button"
          className="selection-ai-icon"
          style={iconStyle}
          aria-label={t("chatExplainSelection")}
          title={t("chatExplainSelection")}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => void explainSelection()}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3l1.4 4.2L18 8.6l-4.2 1.4L12 14l-1.4-4.2L6 8.6l4.6-1.4L12 3zM5 16l.9 2.1L8 19l-2.1.9L5 22l-.9-2.1L2 19l2.1-.9L5 16zM18 15l.7 1.8L20.5 17.5l-1.8.7L18 20l-.7-1.8L15.5 17.5l1.8-.7L18 15z"
            />
          </svg>
        </button>
      ) : null}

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
              {followUps.length > 0 && !busy ? (
                <div className="music-chat-followups" aria-label={t("chatFollowUps")}>
                  <p className="music-chat-followups-label">{t("chatFollowUps")}</p>
                  <div className="music-chat-suggestions">
                    {followUps.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => void ask(question)}
                        disabled={busy}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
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
    </>
  );
}
