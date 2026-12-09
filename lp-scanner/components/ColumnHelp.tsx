"use client";

import { useEffect, useId, useRef, useState } from "react";

type Props = {
  label: string;
  help: string;
  /** Wider panel for long formulas (e.g. Score). */
  wide?: boolean;
  /** Prefer opening toward the left for right-edge columns. */
  align?: "start" | "end";
  sortMarker?: string;
  onSort?: () => void;
  className?: string;
};

/**
 * Column name with explanation on hover (desktop) and click/tap (touch).
 * Sort stays on the label; the ? control toggles the tip without sorting.
 */
export function ColumnHelp({
  label,
  help,
  wide = false,
  align = "start",
  sortMarker = "",
  onSort,
  className = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tipId = useId();
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent | TouchEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(
    () => () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    },
    [],
  );

  function openSoon() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(true), 80);
  }

  function closeSoon() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(false), 120);
  }

  return (
    <div
      ref={wrapRef}
      className={`relative inline-flex max-w-full items-center gap-1 ${className}`}
      onMouseEnter={openSoon}
      onMouseLeave={closeSoon}
    >
      {onSort ? (
        <button
          type="button"
          className="inline-flex items-center gap-0.5 text-left hover:text-teal"
          onClick={onSort}
        >
          <span>{label}</span>
          {sortMarker ? <span aria-hidden>{sortMarker}</span> : null}
        </button>
      ) : (
        <span className="inline-flex items-center gap-0.5">
          <span>{label}</span>
          {sortMarker ? <span aria-hidden>{sortMarker}</span> : null}
        </span>
      )}
      <button
        type="button"
        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold leading-none transition ${
          open
            ? "border-teal bg-teal text-white"
            : "border-line bg-white/80 text-mist hover:border-teal hover:text-teal"
        }`}
        aria-label={`${label}: help`}
        aria-expanded={open}
        aria-controls={tipId}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        ?
      </button>
      {open ? (
        <div
          id={tipId}
          role="tooltip"
          className={`absolute top-[calc(100%+6px)] z-40 rounded-md border border-line bg-white px-3 py-2 text-left text-[11px] font-normal normal-case tracking-normal text-navy-2 shadow-[0_8px_24px_rgba(15,23,42,0.12)] ${
            align === "end" ? "right-0" : "left-0"
          } ${wide ? "w-[min(22rem,calc(100vw-2rem))]" : "w-[min(16rem,calc(100vw-2rem))]"}`}
          onMouseEnter={openSoon}
          onMouseLeave={closeSoon}
        >
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-teal">
            {label}
          </p>
          <p className="whitespace-pre-line leading-relaxed">{help}</p>
        </div>
      ) : null}
    </div>
  );
}
