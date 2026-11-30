"use client";

import { useCallback, useEffect, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import type { Worry, WorryNote, WorryNoteKind } from "@/lib/worries";
import { NoteActions } from "./NoteActions";
import { RichText } from "./RichText";
import { RichTextEditor } from "./RichTextEditor";

type Props = {
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
};

type NoteDrafts = { canDo: string; out: string };

function NoteList({
  notes,
  empty,
  busy,
  canRemove,
  onRemove,
}: {
  notes: WorryNote[];
  empty: string;
  busy: boolean;
  canRemove: boolean;
  onRemove: (id: string) => void;
}) {
  if (notes.length === 0) {
    return <p className="empty quiet">{empty}</p>;
  }
  return (
    <ul className="worry-notes">
      {notes.map((n) => (
        <li key={n.id}>
          <RichText html={n.body} as="div" />
          {canRemove ? (
            <NoteActions
              busy={busy}
              removeLabel="Remove note"
              onRemove={() => onRemove(n.id)}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function WorryCorner({ busy, onBusy, onError, onToast }: Props) {
  const [worries, setWorries] = useState<Worry[]>([]);
  const [title, setTitle] = useState("");
  const [drafts, setDrafts] = useState<Record<string, NoteDrafts>>({});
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

  function draftFor(id: string): NoteDrafts {
    return drafts[id] ?? { canDo: "", out: "" };
  }

  function beginEdit(worry: Worry) {
    setEditingId(worry.id);
    setEditTitle(worry.title);
    setDrafts((prev) => ({
      ...prev,
      [worry.id]: prev[worry.id] ?? { canDo: "", out: "" },
    }));
  }

  function cancelEdit() {
    if (editingId) {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[editingId];
        return next;
      });
    }
    setEditingId(null);
    setEditTitle("");
  }

  async function createWorry(e: React.FormEvent) {
    e.preventDefault();
    const nextTitle = sanitizeHtml(title);
    if (isBlankHtml(nextTitle)) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: nextTitle, action: "create_worry" }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not save worry.");
        return;
      }
      setTitle("");
      const nextWorries = (json.worries ?? []) as Worry[];
      setWorries(nextWorries);
      onToast(json.message || "Saved.");
      const created = nextWorries[0];
      if (created) beginEdit(created);
    } finally {
      onBusy(false);
    }
  }

  async function addNote(worryId: string, kind: WorryNoteKind) {
    const draft = draftFor(worryId);
    const raw = kind === "can_do" ? draft.canDo : draft.out;
    const noteBody = sanitizeHtml(raw);
    if (isBlankHtml(noteBody)) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "add_note", worryId, kind, body: noteBody }),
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
    const nextTitle = sanitizeHtml(editTitle);
    if (isBlankHtml(nextTitle)) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/worries", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, title: nextTitle }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not update.");
        return;
      }
      setEditingId(null);
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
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
      if (editingId === id) cancelEdit();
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

      <form className="compose-box worry-form" onSubmit={(e) => void createWorry(e)}>
        <h4>Write</h4>
        <div className="field">
          <span>What are you worrying about?</span>
          <RichTextEditor
            value={title}
            disabled={busy}
            placeholder="A conversation I’m dreading, money this month, waiting on an answer…"
            ariaLabel="What are you worrying about"
            minHeight="5.25rem"
            onChange={setTitle}
          />
        </div>
        <button type="submit" className="btn-primary" disabled={busy || isBlankHtml(title)}>
          {busy ? "Saving…" : "Add to Worry corner"}
        </button>
      </form>

      <div className="notes-box">
        <h4>Your worries</h4>
        {worries.length === 0 ? (
          <p className="empty">No worries logged — add one when something is looping in your head.</p>
        ) : (
          <ul className="worry-list">
            {worries.map((worry) => {
              const canDos = (worry.notes ?? []).filter((n) => n.kind === "can_do");
              const outs = (worry.notes ?? []).filter((n) => n.kind === "out_of_control");
              const draft = draftFor(worry.id);
              const editing = editingId === worry.id;

              return (
                <li key={worry.id} className={`worry-card${editing ? " editing" : ""}`}>
                  {editing ? (
                    <div className="worry-edit">
                      <div className="field">
                        <span>Worry</span>
                        <RichTextEditor
                          value={editTitle}
                          disabled={busy}
                          ariaLabel="Edit worry"
                          minHeight="4.5rem"
                          onChange={setEditTitle}
                        />
                      </div>

                      <div className="worry-columns">
                        <div className="worry-col can-do">
                          <h4>Things I can do</h4>
                          <NoteList
                            notes={canDos}
                            empty="No actions yet."
                            busy={busy}
                            canRemove
                            onRemove={(id) => void removeNote(id)}
                          />
                          <div className="field compact">
                            <RichTextEditor
                              value={draft.canDo}
                              disabled={busy}
                              placeholder="One concrete step…"
                              ariaLabel="Add something you can do"
                              minHeight="3.75rem"
                              onChange={(html) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [worry.id]: { ...draftFor(worry.id), canDo: html },
                                }))
                              }
                            />
                          </div>
                          <button
                            type="button"
                            className="btn-secondary"
                            disabled={busy || isBlankHtml(draft.canDo)}
                            onClick={() => void addNote(worry.id, "can_do")}
                          >
                            Add action
                          </button>
                        </div>

                        <div className="worry-col out-of-control">
                          <h4>Out of my control</h4>
                          <NoteList
                            notes={outs}
                            empty="Nothing parked here yet."
                            busy={busy}
                            canRemove
                            onRemove={(id) => void removeNote(id)}
                          />
                          <div className="field compact">
                            <RichTextEditor
                              value={draft.out}
                              disabled={busy}
                              placeholder="Name it so you can set it down…"
                              ariaLabel="Add something out of your control"
                              minHeight="3.75rem"
                              onChange={(html) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [worry.id]: { ...draftFor(worry.id), out: html },
                                }))
                              }
                            />
                          </div>
                          <button
                            type="button"
                            className="btn-secondary"
                            disabled={busy || isBlankHtml(draft.out)}
                            onClick={() => void addNote(worry.id, "out_of_control")}
                          >
                            Add out-of-control
                          </button>
                        </div>
                      </div>

                      <div className="cta-row">
                        <button
                          type="button"
                          className="btn-primary quiet"
                          disabled={busy || isBlankHtml(editTitle)}
                          onClick={() => void saveWorryTitle(worry.id)}
                        >
                          Done
                        </button>
                        <button type="button" className="btn-ghost" disabled={busy} onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="note-card-head">
                        <div className="note-card-copy">
                          <RichText html={worry.title} className="worry-title" as="div" />
                          <p className="task-meta">
                            Updated {formatSgtTimestamp(worry.updated_at)} SGT
                          </p>
                        </div>
                        <NoteActions
                          busy={busy}
                          onEdit={() => beginEdit(worry)}
                          onRemove={() => void removeWorry(worry.id)}
                        />
                      </div>

                      <div className="worry-columns">
                        <div className="worry-col can-do">
                          <h4>Things I can do</h4>
                          <NoteList
                            notes={canDos}
                            empty="No actions yet — tap edit to add."
                            busy={busy}
                            canRemove={false}
                            onRemove={() => undefined}
                          />
                        </div>

                        <div className="worry-col out-of-control">
                          <h4>Out of my control</h4>
                          <NoteList
                            notes={outs}
                            empty="Nothing parked here yet — tap edit to add."
                            busy={busy}
                            canRemove={false}
                            onRemove={() => undefined}
                          />
                        </div>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
