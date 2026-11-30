"use client";

import { useCallback, useEffect, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import type { CheerUp } from "@/lib/cheer-ups";

type Props = {
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
};

export function CheerUps({ busy, onBusy, onError, onToast }: Props) {
  const [items, setItems] = useState<CheerUp[]>([]);
  const [title, setTitle] = useState("");
  const [whyText, setWhyText] = useState("");
  const [editing, setEditing] = useState<CheerUp | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/cheer-ups", { cache: "no-store" });
    if (res.status === 401) {
      onError("Sign in through Cursor to keep things that cheer you up.");
      return;
    }
    if (!res.ok) {
      onError("Could not load Things that cheer me up.");
      return;
    }
    const json = await res.json();
    setItems(json.cheerUps ?? []);
  }, [onError]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function saveNew(e: React.FormEvent) {
    e.preventDefault();
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/cheer-ups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, whyText }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not save.");
        return;
      }
      setTitle("");
      setWhyText("");
      onToast(json.message || "Saved.");
      await refresh();
    } finally {
      onBusy(false);
    }
  }

  async function saveEdit() {
    if (!editing) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/cheer-ups", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          title: editing.title,
          whyText: editing.why_text,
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
      const res = await fetch("/api/cheer-ups", {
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
      <h3>Things that cheer me up</h3>
      <p className="section-lede">
        Record what you love to do — or anything you find worth loving — so you can return to it when
        the day feels heavy.
      </p>

      <form className="cheer-form" onSubmit={(e) => void saveNew(e)}>
        <label className="field">
          <span>What cheers you up?</span>
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            rows={2}
            placeholder="A long walk after rain, cooking for someone, a song on repeat…"
            required
          />
        </label>
        <label className="field">
          <span>Why it is worth loving (optional)</span>
          <textarea
            value={whyText}
            onChange={(e) => setWhyText(e.target.value)}
            rows={2}
            placeholder="How it feels, who it’s for, what it unlocks…"
          />
        </label>
        <button type="submit" className="btn-primary" disabled={busy || !title.trim()}>
          {busy ? "Saving…" : "Add to my list"}
        </button>
      </form>

      {items.length === 0 ? (
        <p className="empty">Nothing here yet — add one thing you love.</p>
      ) : (
        <ul className="cheer-list">
          {items.map((item) => (
            <li key={item.id} className="cheer-card">
              {editing?.id === item.id ? (
                <div className="cheer-edit">
                  <textarea
                    rows={2}
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  />
                  <textarea
                    rows={2}
                    value={editing.why_text}
                    onChange={(e) => setEditing({ ...editing, why_text: e.target.value })}
                    placeholder="Why it is worth loving"
                  />
                  <div className="cta-row">
                    <button type="button" className="btn-primary quiet" disabled={busy} onClick={() => void saveEdit()}>
                      Save
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="cheer-title">{item.title}</p>
                  {item.why_text ? <p className="cheer-why">{item.why_text}</p> : null}
                  <p className="task-meta">Updated {formatSgtTimestamp(item.updated_at)} SGT</p>
                  <div className="cta-row">
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={busy}
                      onClick={() => setEditing(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      disabled={busy}
                      onClick={() => void remove(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
