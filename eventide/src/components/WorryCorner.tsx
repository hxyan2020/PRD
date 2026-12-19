"use client";

import { useCallback, useEffect, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import type { Worry, WorryNote } from "@/lib/worries";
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

type WorryFields = {
  title: string;
  canDo: string;
  out: string;
};

const emptyFields: WorryFields = { title: "", canDo: "", out: "" };

function joinNotes(notes: WorryNote[]): string {
  return notes
    .map((n) => sanitizeHtml(n.body).trim())
    .filter((html) => !isBlankHtml(html))
    .join("");
}

function NoteList({ notes, empty }: { notes: WorryNote[]; empty: string }) {
  if (notes.length === 0) {
    return <p className="empty quiet">{empty}</p>;
  }
  return (
    <ul className="worry-notes">
      {notes.map((n) => (
        <li key={n.id}>
          <div className="worry-note-body">
            <RichText html={n.body} as="div" imageRow />
            {n.created_at ? (
              <p className="task-meta">Created {formatSgtTimestamp(n.created_at)} SGT</p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function WorryFieldsEditor({
  fields,
  busy,
  onChange,
  titlePlaceholder,
  titleAria,
}: {
  fields: WorryFields;
  busy: boolean;
  onChange: (next: WorryFields) => void;
  titlePlaceholder?: string;
  titleAria: string;
}) {
  return (
    <div className="worry-fields">
      <div className="field">
        <span>Worry</span>
        <RichTextEditor
          value={fields.title}
          disabled={busy}
          placeholder={titlePlaceholder}
          ariaLabel={titleAria}
          minHeight="4.5rem"
          onChange={(html) => onChange({ ...fields, title: html })}
        />
      </div>
      <div className="field">
        <span>Things I can do</span>
        <RichTextEditor
          value={fields.canDo}
          disabled={busy}
          placeholder="One concrete step…"
          ariaLabel="Things I can do"
          minHeight="3.75rem"
          onChange={(html) => onChange({ ...fields, canDo: html })}
        />
      </div>
      <div className="field">
        <span>Out of my control</span>
        <RichTextEditor
          value={fields.out}
          disabled={busy}
          placeholder="Name it so you can set it down…"
          ariaLabel="Out of my control"
          minHeight="3.75rem"
          onChange={(html) => onChange({ ...fields, out: html })}
        />
      </div>
    </div>
  );
}

export function WorryCorner({ busy, onBusy, onError, onToast }: Props) {
  const [worries, setWorries] = useState<Worry[]>([]);
  const [compose, setCompose] = useState<WorryFields>(emptyFields);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<WorryFields>(emptyFields);

  const refresh = useCallback(async () => {
    const res = await offlineFetch("/api/worries", { cache: "no-store" });
    if (res.status === 401) {
      onError("Sign in through Cursor to use Worry corner.");
      return;
    }
    if (!res.ok) {
      const cached = readSideListCache("/api/worries");
      if (cached) {
        setWorries((cached.worries as Worry[]) ?? []);
        return;
      }
      onError("Could not load Worry corner.");
      return;
    }
    const json = await res.json();
    setWorries(json.worries ?? ((readSideListCache("/api/worries")?.worries as Worry[]) ?? []));
  }, [onError]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function beginEdit(worry: Worry) {
    const canDos = (worry.notes ?? []).filter((n) => n.kind === "can_do");
    const outs = (worry.notes ?? []).filter((n) => n.kind === "out_of_control");
    setEditingId(worry.id);
    setEditFields({
      title: worry.title,
      canDo: joinNotes(canDos),
      out: joinNotes(outs),
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditFields(emptyFields);
  }

  async function createWorry(): Promise<boolean> {
    const title = sanitizeHtml(compose.title);
    if (isBlankHtml(title)) return false;
    const canDo = sanitizeHtml(compose.canDo);
    const out = sanitizeHtml(compose.out);
    onBusy(true);
    onError(null);
    try {
      const res = await offlineFetch("/api/worries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "create_worry",
          title,
          canDo: isBlankHtml(canDo) ? undefined : canDo,
          outOfControl: isBlankHtml(out) ? undefined : out,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not save worry.");
        return false;
      }
      setCompose(emptyFields);
      setWorries(
        json.worries ?? ((readSideListCache("/api/worries")?.worries as Worry[]) ?? []),
      );
      onToast(json.message || "Saved.");
      return true;
    } finally {
      onBusy(false);
    }
  }

  async function saveEdit(id: string) {
    const title = sanitizeHtml(editFields.title);
    if (isBlankHtml(title)) return;
    const canDo = sanitizeHtml(editFields.canDo);
    const out = sanitizeHtml(editFields.out);
    onBusy(true);
    onError(null);
    try {
      const res = await offlineFetch("/api/worries", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id,
          title,
          canDo: isBlankHtml(canDo) ? "" : canDo,
          outOfControl: isBlankHtml(out) ? "" : out,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not update.");
        return;
      }
      cancelEdit();
      setWorries(
        json.worries ?? ((readSideListCache("/api/worries")?.worries as Worry[]) ?? []),
      );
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
      const res = await offlineFetch("/api/worries", {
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
      setWorries(
        json.worries ?? ((readSideListCache("/api/worries")?.worries as Worry[]) ?? []),
      );
      onToast(json.message || "Removed.");
    } finally {
      onBusy(false);
    }
  }

  return (
    <section className="section worry-corner" id="worry-corner">
      <h3 className="page-title">Worry corner</h3>

      <ComposeExpand className="worry-form" heading="Write" buttonLabel="Write a worry">
        {({ close }) => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void createWorry().then((ok) => {
                if (ok) close();
              });
            }}
          >
            <h4>Write</h4>
            <WorryFieldsEditor
              fields={compose}
              busy={busy}
              titlePlaceholder="A conversation I’m dreading, money this month, waiting on an answer…"
              titleAria="What are you worrying about"
              onChange={setCompose}
            />
            <div className="cta-row">
              <button
                type="submit"
                className="btn-primary"
                disabled={busy || isBlankHtml(compose.title)}
              >
                {busy ? "Saving…" : "Add"}
              </button>
              <button type="button" className="btn-ghost" disabled={busy} onClick={close}>
                Close
              </button>
            </div>
          </form>
        )}
      </ComposeExpand>

      <div className="notes-box">
        <h4>Your worries</h4>
        {worries.length === 0 ? (
          <p className="empty">No worries logged — add one when something is looping in your head.</p>
        ) : (
          <ul className="worry-list">
            {worries.map((worry) => {
              const canDos = (worry.notes ?? []).filter((n) => n.kind === "can_do");
              const outs = (worry.notes ?? []).filter((n) => n.kind === "out_of_control");
              const editing = editingId === worry.id;

              return (
                <li key={worry.id} className={`worry-card${editing ? " editing" : ""}`}>
                  {editing ? (
                    <div className="worry-edit">
                      <WorryFieldsEditor
                        fields={editFields}
                        busy={busy}
                        titleAria="Edit worry"
                        onChange={setEditFields}
                      />
                      <div className="cta-row">
                        <button
                          type="button"
                          className="btn-primary quiet"
                          disabled={busy || isBlankHtml(editFields.title)}
                          onClick={() => void saveEdit(worry.id)}
                        >
                          Save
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
                          <RichText html={worry.title} className="worry-title" as="div" imageRow />
                          <p className="task-meta">
                            Created {formatSgtTimestamp(worry.created_at)} SGT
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
                          <NoteList notes={canDos} empty="No actions yet." />
                        </div>
                        <div className="worry-col out-of-control">
                          <h4>Out of my control</h4>
                          <NoteList notes={outs} empty="Nothing parked here yet." />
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
