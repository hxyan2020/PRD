"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import type { AttachmentMeta } from "@/lib/attachments";

/**
 * Date/time fields that honor iOS Safari's native Reset/Clear.
 * Fully controlled inputs break Reset (React restores the prior value;
 * Reset also targets defaultValue). Stay uncontrolled with an empty
 * defaultValue, sync the DOM from props, and report changes upward.
 * @see https://github.com/facebook/react/issues/8938
 */
export function TemporalInput({
  type,
  value,
  onValueChange,
  onBlur,
  ...rest
}: {
  type: "date" | "time";
  value: string;
  onValueChange: (next: string) => void;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "onChange"
>) {
  const localRef = useRef<HTMLInputElement | null>(null);
  const lastEmitted = useRef(value);

  useLayoutEffect(() => {
    const el = localRef.current;
    if (!el) return;
    el.defaultValue = "";
    if (value !== lastEmitted.current || el.value !== value) {
      el.value = value;
      lastEmitted.current = value;
    }
  }, [value]);

  function emit(next: string) {
    if (next === lastEmitted.current) return;
    lastEmitted.current = next;
    onValueChange(next);
  }

  return (
    <input
      {...rest}
      ref={localRef}
      type={type}
      defaultValue=""
      onChange={(e) => emit(e.target.value)}
      onInput={(e) => emit((e.target as HTMLInputElement).value)}
      onBlur={(e) => {
        emit(e.currentTarget.value);
        onBlur?.(e);
      }}
    />
  );
}

const COMPLETE_FLASH_MS = 320;

export function dateLabel(value: string | Date) {
  const iso = String(value).slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-SG", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function severityClass(s: string, mustDo = false) {
  if (mustDo) return "sev must";
  return `sev ${s.toLowerCase()}`;
}

export function DayMarkBadge({
  mark,
  compact = false,
}: {
  mark: {
    kind: "weekend" | "public_holiday";
    mark: string;
    detail: string;
    weekend: boolean;
  };
  compact?: boolean;
}) {
  const title =
    mark.kind === "public_holiday"
      ? mark.weekend
        ? `${mark.detail} · also weekend`
        : mark.detail
      : mark.detail;
  return (
    <span
      className={`day-mark day-mark-${mark.kind}${compact ? " compact" : ""}`}
      title={title}
      aria-label={`${mark.mark}: ${title}`}
    >
      {compact ? (mark.kind === "weekend" ? "Weekend" : "SG holiday") : mark.mark}
      {!compact ? <span className="day-mark-detail"> · {mark.detail}</span> : null}
    </span>
  );
}

export function SeverityPicker({
  value,
  onChange,
  options,
  ariaLabel = "Severity",
}: {
  value: string;
  options: readonly string[];
  onChange: (s: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="sev-picker" role="group" aria-label={ariaLabel}>
      {options.map((s) => (
        <button
          key={s}
          type="button"
          className={value === s ? `sev-chip active ${s.toLowerCase()}` : `sev-chip ${s.toLowerCase()}`}
          onClick={() => onChange(s)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export function TaskCompleteToggle({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void | boolean | Promise<void | boolean>;
}) {
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const shown = optimistic ?? checked;

  useEffect(() => {
    setOptimistic(null);
    setPending(false);
  }, [checked]);

  return (
    <label className="task-check">
      <input
        type="checkbox"
        checked={shown}
        disabled={disabled || pending}
        aria-label={label}
        onChange={() => {
          void (async () => {
            const next = !shown;
            setOptimistic(next);
            setPending(true);
            try {
              // Fill black first, then move the row to Finished.
              if (next) {
                await new Promise((resolve) => setTimeout(resolve, COMPLETE_FLASH_MS));
              }
              const ok = await Promise.resolve(onToggle());
              if (ok === false || !next) setOptimistic(null);
              // On successful complete, keep black fill until the row unmounts.
            } catch {
              setOptimistic(null);
            } finally {
              setPending(false);
            }
          })();
        }}
      />
      <span className="task-check-box" aria-hidden="true" />
    </label>
  );
}

/** Full-viewport centered image viewer (portaled to body so transforms cannot trap fixed). */
export function ImageLightbox({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="image-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={alt || "Image"}
      onClick={onClose}
    >
      <button type="button" className="image-lightbox-close" aria-label="Close image" onClick={onClose}>
        Close
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="image-lightbox-img"
        onClick={(e) => e.stopPropagation()}
      />
    </div>,
    document.body,
  );
}

export function AttachmentThumbnails({ items }: { items: AttachmentMeta[] }) {
  const [open, setOpen] = useState<{ src: string; alt: string } | null>(null);
  if (!items.length) return null;
  return (
    <>
      <ul className="attachment-thumbs">
        {items.map((item) => (
          <li key={item.id}>
            {item.mime_type.startsWith("image/") ? (
              <button
                type="button"
                className="attachment-thumb-btn"
                aria-label={`Expand ${item.filename}`}
                onClick={() =>
                  setOpen({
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
                className="attachment-file-chip"
                href={`/api/attachments/${item.id}?download=1`}
                target="_blank"
                rel="noreferrer"
              >
                {item.filename}
              </a>
            )}
          </li>
        ))}
      </ul>
      {open ? (
        <ImageLightbox src={open.src} alt={open.alt} onClose={() => setOpen(null)} />
      ) : null}
    </>
  );
}
