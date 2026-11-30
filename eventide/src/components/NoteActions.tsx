"use client";

type Props = {
  busy?: boolean;
  onEdit?: () => void;
  onRemove?: () => void;
  editLabel?: string;
  removeLabel?: string;
  className?: string;
};

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M3.5 17.6V20.5h2.9l8.55-8.55-2.9-2.9L3.5 17.6Zm16.71-9.46a.77.77 0 0 0 0-1.09l-2.26-2.26a.77.77 0 0 0-1.09 0l-1.77 1.77 3.35 3.35 1.77-1.77Z"
      />
    </svg>
  );
}

function RemoveIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M7 19a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9H7v10ZM18 6h-3.5l-1-1h-3l-1 1H6v2h12V6Z"
      />
    </svg>
  );
}

export function NoteActions({
  busy = false,
  onEdit,
  onRemove,
  editLabel = "Edit",
  removeLabel = "Remove",
  className = "",
}: Props) {
  if (!onEdit && !onRemove) return null;

  return (
    <div className={`note-actions ${className}`.trim()} role="group" aria-label="Note actions">
      {onEdit ? (
        <button
          type="button"
          className="note-action-btn edit"
          disabled={busy}
          aria-label={editLabel}
          title={editLabel}
          onClick={onEdit}
        >
          <PencilIcon />
        </button>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          className="note-action-btn remove"
          disabled={busy}
          aria-label={removeLabel}
          title={removeLabel}
          onClick={onRemove}
        >
          <RemoveIcon />
        </button>
      ) : null}
    </div>
  );
}
