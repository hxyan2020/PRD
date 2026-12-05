"use client";

import { useState, type ReactNode } from "react";

type Props = {
  /** Label on the collapsed expand button. */
  buttonLabel: string;
  /** Optional heading shown above the button when collapsed. */
  heading?: string;
  className?: string;
  /** Start expanded (default false). */
  defaultOpen?: boolean;
  children: (api: { open: boolean; close: () => void; openEditor: () => void }) => ReactNode;
};

/**
 * Collapsed-by-default compose shell: one button expands the full editor.
 */
export function ComposeExpand({
  buttonLabel,
  heading,
  className,
  defaultOpen = false,
  children,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);

  function close() {
    setOpen(false);
  }

  function openEditor() {
    setOpen(true);
  }

  if (!open) {
    return (
      <div className={["compose-box compose-expand collapsed", className].filter(Boolean).join(" ")}>
        {heading ? <h4>{heading}</h4> : null}
        <div className="cta-row">
          <button type="button" className="btn-primary" onClick={openEditor}>
            {buttonLabel}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={["compose-box compose-expand open", className].filter(Boolean).join(" ")}>
      {children({ open, close, openEditor })}
    </div>
  );
}
