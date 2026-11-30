"use client";

import { useEffect, useRef, useState, type DragEvent, type ClipboardEvent } from "react";
import {
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MAX_PER_PARENT,
  formatByteSize,
  isAllowedMime,
  isImageMime,
  type AttachmentMeta,
} from "@/lib/attachments";
import { ImageLightbox } from "./duskline-ui";

type Props = {
  journalEntryId?: string | null;
  taskId?: string | null;
  /** Existing saved attachments (from dashboard). */
  attachments?: AttachmentMeta[];
  /** Pending local files to upload after parent save. */
  pending?: PendingFile[];
  onPendingChange?: (files: PendingFile[]) => void;
  /** When parent already exists, upload immediately. */
  immediate?: boolean;
  busy?: boolean;
  onBusy?: (v: boolean) => void;
  onError?: (msg: string | null) => void;
  onToast?: (msg: string) => void;
  onChanged?: () => void;
  compact?: boolean;
  /** Sit inside an editor card; larger previews + drop/paste hints. */
  embedded?: boolean;
};

export type PendingFile = {
  key: string;
  file: File;
  previewUrl: string | null;
};

/** Stable empty lists — default `= []` would allocate a new array every render and
 *  retrigger the attachments sync effect → setState → infinite DOM mutations. */
export const EMPTY_ATTACHMENTS: AttachmentMeta[] = [];
const EMPTY_PENDING: PendingFile[] = [];

async function maybeCompressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  if (file.size <= ATTACHMENT_MAX_BYTES) return file;

  const bitmap = await createImageBitmap(file);
  const maxEdge = 1600;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/jpeg", 0.82),
  );
  if (!blob) return file;
  const name = file.name.replace(/\.\w+$/, "") + ".jpg";
  return new File([blob], name, { type: "image/jpeg" });
}

export async function uploadAttachmentFile(input: {
  file: File;
  journalEntryId?: string | null;
  taskId?: string | null;
}): Promise<{ ok: true; attachment: AttachmentMeta } | { ok: false; error: string }> {
  const prepared = await maybeCompressImage(input.file);
  if (!isAllowedMime(prepared.type)) {
    return { ok: false, error: "Only images, PDF, and plain text are allowed." };
  }
  if (prepared.size > ATTACHMENT_MAX_BYTES) {
    return {
      ok: false,
      error: `File too large after compress (max ${Math.floor(ATTACHMENT_MAX_BYTES / 1024)} KB).`,
    };
  }
  const body = new FormData();
  body.set("file", prepared);
  if (input.journalEntryId) body.set("journalEntryId", input.journalEntryId);
  if (input.taskId) body.set("taskId", input.taskId);
  const res = await fetch("/api/attachments", { method: "POST", body });
  const json = await res.json();
  if (!res.ok) return { ok: false, error: json.error || "Upload failed." };
  return { ok: true, attachment: json.attachment as AttachmentMeta };
}

export function AttachmentsPanel({
  journalEntryId,
  taskId,
  attachments = EMPTY_ATTACHMENTS,
  pending = EMPTY_PENDING,
  onPendingChange,
  immediate = false,
  busy = false,
  onBusy,
  onError,
  onToast,
  onChanged,
  compact = false,
  embedded = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localList, setLocalList] = useState<AttachmentMeta[]>(attachments);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    setLocalList(attachments);
  }, [attachments]);

  const canAttach = Boolean(journalEntryId || taskId || onPendingChange);
  const totalCount = localList.length + pending.length;
  const slotsLeft = ATTACHMENT_MAX_PER_PARENT - totalCount;

  async function refreshSaved() {
    if (!journalEntryId && !taskId) return;
    const qs = journalEntryId
      ? `journalEntryId=${encodeURIComponent(journalEntryId)}`
      : `taskId=${encodeURIComponent(taskId!)}`;
    const res = await fetch(`/api/attachments?${qs}`, { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    setLocalList(json.attachments ?? []);
  }

  async function ingestFiles(files: FileList | File[] | null) {
    if (!files || !canAttach) return;
    onError?.(null);
    const list = Array.from(files);
    const incoming = list.slice(0, Math.max(0, slotsLeft));
    if (incoming.length === 0) {
      onError?.(`At most ${ATTACHMENT_MAX_PER_PARENT} attachments.`);
      return;
    }

    if (immediate && (journalEntryId || taskId)) {
      onBusy?.(true);
      try {
        for (const file of incoming) {
          const result = await uploadAttachmentFile({ file, journalEntryId, taskId });
          if (!result.ok) {
            onError?.(result.error);
            break;
          }
          onToast?.(`Attached ${result.attachment.filename}`);
        }
        await refreshSaved();
        onChanged?.();
      } finally {
        onBusy?.(false);
        if (inputRef.current) inputRef.current.value = "";
      }
      return;
    }

    if (!onPendingChange) return;
    const next = [...pending];
    for (const file of incoming) {
      if (!isAllowedMime(file.type) && !file.type.startsWith("image/")) {
        onError?.("Only images, PDF, and plain text are allowed.");
        continue;
      }
      const previewUrl = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
      next.push({ key: crypto.randomUUID(), file, previewUrl });
    }
    onPendingChange(next.slice(0, ATTACHMENT_MAX_PER_PARENT));
    if (inputRef.current) inputRef.current.value = "";
  }

  async function removeSaved(id: string) {
    onBusy?.(true);
    onError?.(null);
    try {
      const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        onError?.(json.error || "Could not remove attachment.");
        return;
      }
      setLocalList((list) => list.filter((a) => a.id !== id));
      onToast?.("Attachment removed.");
      onChanged?.();
    } finally {
      onBusy?.(false);
    }
  }

  function removePending(key: string) {
    if (!onPendingChange) return;
    const target = pending.find((p) => p.key === key);
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    onPendingChange(pending.filter((p) => p.key !== key));
  }

  function onDragOver(e: DragEvent) {
    if (!canAttach || slotsLeft <= 0) return;
    e.preventDefault();
    setDragging(true);
  }

  function onDragLeave(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void ingestFiles(e.dataTransfer.files);
  }

  function onPaste(e: ClipboardEvent) {
    if (!canAttach || slotsLeft <= 0) return;
    const items = e.clipboardData?.files;
    if (!items?.length) return;
    e.preventDefault();
    void ingestFiles(items);
  }

  const classes = [
    "attachments-panel",
    compact ? "compact" : "",
    embedded ? "embedded" : "",
    dragging ? "dragging" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={classes}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onPaste={onPaste}
    >
      {!compact && !embedded && (
        <p className="attachments-lede">
          Attach photos or files (JPEG, PNG, WebP, GIF, PDF, text · max{" "}
          {Math.floor(ATTACHMENT_MAX_BYTES / 1024)} KB each · up to {ATTACHMENT_MAX_PER_PARENT}).
        </p>
      )}

      {(localList.length > 0 || pending.length > 0) && (
        <ul className="attachment-grid">
          {localList.map((item) => (
            <li key={item.id} className="attachment-card">
              {isImageMime(item.mime_type) ? (
                <button
                  type="button"
                  className="attachment-expand-btn"
                  aria-label={`Expand ${item.filename}`}
                  onClick={() =>
                    setLightbox({
                      src: `/api/attachments/${item.id}`,
                      alt: item.filename,
                    })
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/attachments/${item.id}`} alt="" />
                </button>
              ) : (
                <a
                  className="attachment-file"
                  href={`/api/attachments/${item.id}?download=1`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {item.filename}
                </a>
              )}
              <div className="attachment-meta">
                <span>{formatByteSize(item.byte_size)}</span>
                <button
                  type="button"
                  className="linkish"
                  disabled={busy}
                  onClick={() => void removeSaved(item.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
          {pending.map((item) => (
            <li key={item.key} className="attachment-card pending">
              {item.previewUrl ? (
                <button
                  type="button"
                  className="attachment-expand-btn"
                  aria-label={`Expand ${item.file.name}`}
                  onClick={() =>
                    setLightbox({
                      src: item.previewUrl!,
                      alt: item.file.name,
                    })
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.previewUrl} alt="" />
                </button>
              ) : (
                <span className="attachment-file">{item.file.name}</span>
              )}
              <div className="attachment-meta">
                <span>Pending · {formatByteSize(item.file.size)}</span>
                <button type="button" className="linkish" onClick={() => removePending(item.key)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {lightbox ? (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      ) : null}

      {canAttach && slotsLeft > 0 && (
        <div className="attachment-actions">
          <button
            type="button"
            className="btn-secondary"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {immediate ? "Add file or image" : "Attach file or image"}
          </button>
          {embedded && (
            <span className="attachment-hint">Drop, paste, or pick · saved with this item</span>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain"
            multiple
            hidden
            onChange={(e) => void ingestFiles(e.target.files)}
          />
        </div>
      )}
    </div>
  );
}
