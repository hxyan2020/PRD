"use client";

import { useState } from "react";
import type { AttachmentMeta } from "@/lib/attachments";
import { formatSgtTimestamp } from "@/lib/format";
import { GRATITUDE_SEVERITIES, type ActiveGratitude } from "@/lib/gratitude";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import type { GratitudeSeverity } from "@/lib/types";
import { offlineFetch } from "@/lib/offline-journal";
import { AttachmentsPanel, EMPTY_ATTACHMENTS } from "./AttachmentsPanel";
import { AttachmentThumbnails, dateLabel, severityClass, SeverityPicker } from "./duskline-ui";
import { NoteActions } from "./NoteActions";
import { RichText } from "./RichText";
import { RichTextEditor } from "./RichTextEditor";

type Props = {
  entries: ActiveGratitude[];
  today?: string;
  attachmentsByJournalId?: Record<string, AttachmentMeta[]>;
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
  onChanged: () => Promise<void>;
  /** Cooling / expired / all (per-note cooling status). */
  mode?: "cooling" | "expired" | "all";
  /** Hide edit/delete — used when the note is a navigation preview. */
  hideActions?: boolean;
};

export function GratitudeNoteList({
  entries,
  today = "",
  attachmentsByJournalId,
  busy,
  onBusy,
  onError,
  onToast,
  onChanged,
  mode = "cooling",
  hideActions = false,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editSeverity, setEditSeverity] = useState<GratitudeSeverity>("P2");

  function beginEdit(entry: ActiveGratitude) {
    setEditingId(entry.id);
    setEditText(entry.gratitude_text);
    // P4 is legacy-only — picker is P0–P3; remap old P4 notes to P3 when editing.
    setEditSeverity(entry.gratitude_severity === "P4" ? "P3" : entry.gratitude_severity);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditText("");
    setEditSeverity("P2");
  }

  async function saveEdit(id: string) {
    const text = sanitizeHtml(editText);
    if (isBlankHtml(text)) {
      onError("Write a gratitude before saving.");
      return;
    }
    onBusy(true);
    onError(null);
    try {
      const res = await offlineFetch("/api/gratitude", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id,
          gratitudeText: text,
          gratitudeSeverity: editSeverity,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not save gratitude.");
        return;
      }
      onToast(json.message || "Gratitude saved.");
      cancelEdit();
      await onChanged();
    } finally {
      onBusy(false);
    }
  }

  async function remove(id: string) {
    onBusy(true);
    onError(null);
    try {
      const res = await offlineFetch("/api/gratitude", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not remove gratitude.");
        return;
      }
      if (editingId === id) cancelEdit();
      onToast(json.message || "Gratitude deleted.");
      await onChanged();
    } finally {
      onBusy(false);
    }
  }

  return (
    <ul className="gratitude-list">
      {entries.map((entry) => {
        const isTonight = today && String(entry.entry_date).slice(0, 10) === today;
        const expired =
          mode === "expired" || (mode === "all" && entry.mornings_remaining === 0 && !isTonight);
        const editing = editingId === entry.id;
        return (
          <li key={entry.id} className={editing ? "gratitude-note editing" : "gratitude-note"}>
            {editing ? (
              <div className="gratitude-edit">
                <div className="gratitude-meta">
                  <time dateTime={String(entry.entry_date).slice(0, 10)}>
                    {dateLabel(entry.entry_date)}
                    {isTonight ? " · tonight" : ""}
                  </time>
                </div>
                <RichTextEditor
                  value={editText}
                  disabled={busy}
                  ariaLabel="Edit gratitude"
                  minHeight="4.5rem"
                  onChange={setEditText}
                />
                <SeverityPicker
                  value={editSeverity}
                  options={GRATITUDE_SEVERITIES}
                  onChange={(s) => setEditSeverity(s as GratitudeSeverity)}
                  ariaLabel="Gratitude severity"
                />
                <AttachmentsPanel
                  embedded
                  compact
                  journalEntryId={entry.id}
                  attachments={attachmentsByJournalId?.[entry.id] ?? EMPTY_ATTACHMENTS}
                  immediate
                  busy={busy}
                  onBusy={onBusy}
                  onError={onError}
                  onToast={onToast}
                  onChanged={() => void onChanged()}
                />
                <div className="cta-row">
                  <button
                    type="button"
                    className="btn-primary quiet"
                    disabled={busy || isBlankHtml(editText)}
                    onClick={() => void saveEdit(entry.id)}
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
                    <div className="gratitude-meta">
                      <span className={severityClass(entry.gratitude_severity)}>
                        {entry.gratitude_severity}
                      </span>
                      <time dateTime={String(entry.entry_date).slice(0, 10)}>
                        {dateLabel(entry.entry_date)}
                        {!expired && isTonight ? " · tonight" : ""}
                      </time>
                      <span className="gratitude-window">
                        {expired
                          ? `Cooled through ${dateLabel(entry.expires_on)}`
                          : isTonight
                            ? `Starts tomorrow · ${entry.mornings_remaining} morning${entry.mornings_remaining === 1 ? "" : "s"}`
                            : `${entry.mornings_remaining} morning${entry.mornings_remaining === 1 ? "" : "s"} left · through ${dateLabel(entry.expires_on)}`}
                      </span>
                    </div>
                    <RichText html={entry.gratitude_text} imageRow />
                    {entry.created_at ? (
                      <p className="task-meta">
                        Created {formatSgtTimestamp(entry.created_at)} SGT
                      </p>
                    ) : null}
                    <AttachmentThumbnails items={attachmentsByJournalId?.[entry.id] ?? []} />
                  </div>
                  {hideActions ? null : (
                    <NoteActions
                      busy={busy}
                      editLabel="Edit gratitude"
                      removeLabel="Delete gratitude"
                      onEdit={() => beginEdit(entry)}
                      onRemove={() => void remove(entry.id)}
                    />
                  )}
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
