"use client";

import { useCallback, useEffect, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import type { CheerUp } from "@/lib/cheer-ups";
import { offlineFetch, readSideListCache } from "@/lib/offline-journal";
import { ComposeExpand } from "./ComposeExpand";
import { NoteActions } from "./NoteActions";
import { RichText } from "./RichText";
import { RichTextEditor } from "./RichTextEditor";

type Props = {
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
};

export function CheerUps({ busy, onBusy, onError, onToast }: Props) {
  const [items, setItems] = useState<CheerUp[]>([]);
  const [title, setTitle] = useState("");
  const [newToTry, setNewToTry] = useState(false);
  const [editing, setEditing] = useState<CheerUp | null>(null);

  const refresh = useCallback(async () => {
    const res = await offlineFetch("/api/cheer-ups", { cache: "no-store" });
    if (res.status === 401) {
      onError("Sign in through Cursor to keep things that cheer you up.");
      return;
    }
    if (!res.ok) {
      const cached = readSideListCache("/api/cheer-ups");
      if (cached) {
        setItems((cached.cheerUps as CheerUp[]) ?? []);
        return;
      }
      onError("Could not load Things that cheer me up.");
      return;
    }
    const json = await res.json();
    if (json.queued) {
      const cached = readSideListCache("/api/cheer-ups");
      setItems((cached?.cheerUps as CheerUp[]) ?? []);
      return;
    }
    setItems(json.cheerUps ?? []);
  }, [onError]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function saveNew(): Promise<boolean> {
    const nextTitle = sanitizeHtml(title);
    if (isBlankHtml(nextTitle)) return false;
    onBusy(true);
    onError(null);
    try {
      const res = await offlineFetch("/api/cheer-ups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: nextTitle, newToTry }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not save.");
        return false;
      }
      setTitle("");
      setNewToTry(false);
      onToast(json.message || "Saved.");
      await refresh();
      return true;
    } finally {
      onBusy(false);
    }
  }

  async function saveEdit() {
    if (!editing) return;
    const nextTitle = sanitizeHtml(editing.title);
    if (isBlankHtml(nextTitle)) return;
    onBusy(true);
    onError(null);
    try {
      const res = await offlineFetch("/api/cheer-ups", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          title: nextTitle,
          newToTry: editing.new_to_try,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not update.");
        return;
      }
      setEditing(null);
      onToast(json.message || "Updated.");
      await refresh();
    } finally {
      onBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this from Things that cheer me up?")) return;
    onBusy(true);
    onError(null);
    try {
      const res = await offlineFetch("/api/cheer-ups", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not remove.");
        return;
      }
      onToast(json.message || "Removed.");
      await refresh();
    } finally {
      onBusy(false);
    }
  }

  return (
    <section className="section cheer-ups" id="cheer-ups">
      <h3 className="page-title">Things that cheer me up</h3>

      <ComposeExpand className="cheer-form" heading="Write" buttonLabel="Write a cheer-up">
        {({ close }) => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveNew().then((ok) => {
                if (ok) close();
              });
            }}
          >
            <h4>Write</h4>
            <div className="field">
              <span>What cheers you up?</span>
              <RichTextEditor
                value={title}
                disabled={busy}
                placeholder="A long walk after rain, cooking for someone, a song on repeat…"
                ariaLabel="What cheers you up"
                minHeight="5.25rem"
                onChange={setTitle}
              />
            </div>
            <label className="check-row">
              <input
                type="checkbox"
                checked={newToTry}
                disabled={busy}
                onChange={(e) => setNewToTry(e.target.checked)}
              />
              New thing to try
            </label>
            <div className="cta-row">
              <button type="submit" className="btn-primary" disabled={busy || isBlankHtml(title)}>
                {busy ? "Saving…" : "Add to my list"}
              </button>
              <button type="button" className="btn-ghost" disabled={busy} onClick={close}>
                Close
              </button>
            </div>
          </form>
        )}
      </ComposeExpand>

      <div className="notes-box">
        <h4>My list</h4>
        {items.length === 0 ? (
          <p className="empty">Nothing here yet — add one thing you love.</p>
        ) : (
          <ul className="cheer-list">
            {items.map((item) => (
              <li
                key={item.id}
                className={item.new_to_try ? "cheer-card cheer-card-new-to-try" : "cheer-card"}
              >
                {editing?.id === item.id ? (
                  <div className="cheer-edit">
                    <RichTextEditor
                      value={editing.title}
                      disabled={busy}
                      ariaLabel="Edit cheer-up"
                      minHeight="4.5rem"
                      onChange={(html) => setEditing({ ...editing, title: html })}
                    />
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={editing.new_to_try}
                        disabled={busy}
                        onChange={(e) =>
                          setEditing({ ...editing, new_to_try: e.target.checked })
                        }
                      />
                      New thing to try
                    </label>
                    <div className="cta-row">
                      <button
                        type="button"
                        className="btn-primary quiet"
                        disabled={busy || isBlankHtml(editing.title)}
                        onClick={() => void saveEdit()}
                      >
                        Save
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="note-card-head">
                      <div className="note-card-copy">
                        <RichText html={item.title} className="cheer-title" as="div" imageRow />
                        <ul className="task-meta">
                          {item.new_to_try ? <li>New thing to try</li> : null}
                          <li>Created {formatSgtTimestamp(item.created_at)} SGT</li>
                        </ul>
                      </div>
                      <NoteActions
                        busy={busy}
                        onEdit={() => setEditing(item)}
                        onRemove={() => void remove(item.id)}
                      />
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
