"use client";

import { useCallback, useEffect, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import type { Worry, WorryNoteKind } from "@/lib/worries";

type Props = {
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
};

export function WorryCorner({ busy, onBusy, onError, onToast }: Props) {
  const [worries, setWorries] = useState<Worry[]>([]);
  const [title, setTitle] = useState("");
  const [drafts, setDrafts] = useState<Record<string, { canDo: string; out: string }>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const refresh = useCallback(async () => {
    const res = await fetch("/api/worries", { cache: "no-store" });
    if (res.status === 401) {
      onError("Sign in through Cursor to use Worry corner.");
      return;
    }
    if (!res.ok) {
      onError("Could not load Worry corner.");
      return;
    }
    const json = await res.json();
    setWorries(json.worries ?? []);
  }, [onError]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function draftFor(id: string) {
    return drafts[id] ?? { canDo: "", out: "" };
  }

  async function createWorry(e: React.FormEvent) {
    e.preventDefault();
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, action: "create_worry" }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not save worry.");
        return;
      }
      setTitle("");
      setWorries(json.worries ?? []);
      onToast(json.message || "Saved.");
    } finally {
      onBusy(false);
    }
  }

  async function addNote(worryId: string, kind: WorryNoteKind) {
    const draft = draftFor(worryId);
    const body = kind === "can_do" ? draft.canDo.trim() : draft.out.trim();
    if (!body) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "add_note", worryId, kind, body }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not add note.");
        return;
      }
      setDrafts((prev) => ({
        ...prev,
        [worryId]: {
          canDo: kind === "can_do" ? "" : prev[worryId]?.canDo ?? "",
          out: kind === "out_of_control" ? "" : prev[worryId]?.out ?? "",
        },
      }));
      setWorries(json.worries ?? []);
      onToast(json.message || "Added.");
    } finally {
      onBusy(false);
    }
  }

  async function saveWorryTitle(id: string) {
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, title: editTitle }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not update.");
        return;
      }
      setEditingId(null);
      setWorries(json.worries ?? []);
      onToast(json.message || "Updated.");
    } finally {
      onBusy(false);
    }
  }

  async function removeWorry(id: string) {
    if (!window.confirm("Remove this worry and its notes?")) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not remove.");
        return;
      }
      setWorries(json.worries ?? []);
      onToast(json.message || "Removed.");
    } finally {
      onBusy(false);
    }
  }

  async function removeNote(noteId: string) {
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ noteId }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not remove note.");
        return;
      }
      setWorries(json.worries ?? []);
      onToast(json.message || "Removed.");
    } finally {
      onBusy(false);
    }
  }

  return (
    <section className="section worry-corner" id="worry-corner">
      <h3>Worry corner</h3>
      <p className="section-lede">
        Write down what is weighing on you. For each worry, add what you can do — or name what is out
        of your control so you can set it down.
      </p>

      <form className="worry-form" onSubmit={(e) => void createWorry(e)}>
        <label className="field">
          <span>What are you worrying about?</span>
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            rows={2}
            placeholder="A conversation I’m dreading, money this month, waiting on an answer…"
            required
          />
        </label>
        <button type="submit" className="btn-primary" disabled={busy || !title.trim()}>
          {busy ? "Saving…" : "Add to Worry corner"}
        </button>
      </form>

      {worries.length === 0 ? (
        <p className="empty">No worries logged — add one when something is looping in your head.</p>
      ) : (
        <ul className="worry-list">
          {worries.map((worry) => {
            const canDos = (worry.notes ?? []).filter((n) => n.kind === "can_do");
            const outs = (worry.notes ?? []).filter((n) => n.kind === "out_of_control");
            const draft = draftFor(worry.id);
            return (
              <li key={worry.id} className="worry-card">
                {editingId === worry.id ? (
                  <div className="worry-edit">
                    <textarea
                      rows={2}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                    <div className="cta-row">
                      <button
                        type="button"
                        className="btn-primary quiet"
                        disabled={busy}
                        onClick={() => void saveWorryTitle(worry.id)}
                      >
                        Save
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="worry-title">{worry.title}</p>
                    <p className="task-meta">Updated {formatSgtTimestamp(worry.updated_at)} SGT</p>
                    <div className="cta-row">
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={busy}
                        onClick={() => {
                          setEditingId(worry.id);
                          setEditTitle(worry.title);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        disabled={busy}
                        onClick={() => void removeWorry(worry.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </>
                )}

                <div className="worry-columns">
                  <div className="worry-col can-do">
                    <h4>Things I can do</h4>
                    {canDos.length === 0 ? (
                      <p className="empty quiet">No actions yet.</p>
                    ) : (
                      <ul className="worry-notes">
                        {canDos.map((n) => (
                          <li key={n.id}>
                            <span>{n.body}</span>
                            <button
                              type="button"
                              className="linkish"
                              disabled={busy}
                              onClick={() => void removeNote(n.id)}
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <label className="field compact">
                      <span className="sr-only">Add something you can do</span>
                      <textarea
                        rows={2}
                        value={draft.canDo}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [worry.id]: { ...draftFor(worry.id), canDo: e.target.value },
                          }))
                        }
                        placeholder="One concrete step…"
                      />
                    </label>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={busy || !draft.canDo.trim()}
                      onClick={() => void addNote(worry.id, "can_do")}
                    >
                      Add action
                    </button>
                  </div>

                  <div className="worry-col out-of-control">
                    <h4>Out of my control</h4>
                    {outs.length === 0 ? (
                      <p className="empty quiet">Nothing parked here yet.</p>
                    ) : (
                      <ul className="worry-notes">
                        {outs.map((n) => (
                          <li key={n.id}>
                            <span>{n.body}</span>
                            <button
                              type="button"
                              className="linkish"
                              disabled={busy}
                              onClick={() => void removeNote(n.id)}
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <label className="field compact">
                      <span className="sr-only">Add something out of your control</span>
                      <textarea
                        rows={2}
                        value={draft.out}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [worry.id]: { ...draftFor(worry.id), out: e.target.value },
                          }))
                        }
                        placeholder="Name it so you can set it down…"
                      />
                    </label>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={busy || !draft.out.trim()}
                      onClick={() => void addNote(worry.id, "out_of_control")}
                    >
                      Add out-of-control
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
