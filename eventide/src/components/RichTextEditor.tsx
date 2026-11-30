"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";

const FONT_SIZES = [
  { value: "2", label: "S", title: "Small" },
  { value: "3", label: "M", title: "Normal" },
  { value: "5", label: "L", title: "Large" },
  { value: "6", label: "XL", title: "Extra large" },
] as const;

const TEXT_COLORS = [
  { value: "#1c2428", label: "Ink" },
  { value: "#0f766e", label: "Teal" },
  { value: "#d97706", label: "Amber" },
  { value: "#dc2626", label: "Red" },
  { value: "#2563eb", label: "Blue" },
  { value: "#7c3aed", label: "Violet" },
] as const;

const HIGHLIGHTS = [
  { value: "#fde68a", label: "Yellow" },
  { value: "#bbf7d0", label: "Green" },
  { value: "#bae6fd", label: "Blue" },
  { value: "#fecdd3", label: "Rose" },
  { value: "#e9d5ff", label: "Violet" },
] as const;

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minHeight?: string;
  ariaLabel?: string;
};

function ToolBtn({
  title,
  active,
  disabled,
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={active ? "rte-btn active" : "rte-btn"}
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function run(command: string, value?: string): boolean {
  return document.execCommand(command, false, value);
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "",
  disabled = false,
  minHeight = "5.5rem",
  ariaLabel,
}: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState<"size" | "color" | "highlight" | "table" | "code" | null>(
    null,
  );
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [codeLang, setCodeLang] = useState("plaintext");
  const reactId = useId();
  const blank = isBlankHtml(value);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (document.activeElement === el) return;
    const next = sanitizeHtml(value || "");
    if (el.innerHTML !== next) el.innerHTML = next;
  }, [value]);

  function emit() {
    const el = editorRef.current;
    if (!el) return;
    onChange(sanitizeHtml(el.innerHTML));
  }

  function focusEditor() {
    editorRef.current?.focus();
  }

  function withSelection(fn: () => void) {
    focusEditor();
    fn();
    emit();
  }

  function clearHighlight() {
    withSelection(() => {
      run("removeFormat");
      // Also try transparent hilite when supported
      run("hiliteColor", "transparent");
      run("backColor", "transparent");
    });
  }

  function applyHighlight(color: string) {
    withSelection(() => {
      if (!run("hiliteColor", color)) run("backColor", color);
    });
    setMenu(null);
  }

  function insertTable() {
    const rows = Math.min(8, Math.max(1, tableRows));
    const cols = Math.min(8, Math.max(1, tableCols));
    const cells = Array.from({ length: cols }, () => "<td>&nbsp;</td>").join("");
    const body = Array.from({ length: rows }, () => `<tr>${cells}</tr>`).join("");
    withSelection(() => {
      run("insertHTML", `<table class="rte-table"><tbody>${body}</tbody></table><p><br></p>`);
    });
    setMenu(null);
  }

  function insertCode() {
    const lang = codeLang.trim() || "plaintext";
    withSelection(() => {
      run(
        "insertHTML",
        `<pre class="notebook-code-block" data-lang="${lang}"><code data-lang="${lang}">// code</code></pre><p><br></p>`,
      );
    });
    setMenu(null);
  }

  async function onPickImage(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpe?g|gif|webp)$/i.test(file.type)) {
      return;
    }
    if (file.size > 900_000) {
      // Compress via canvas for large photos
      const dataUrl = await compressImage(file, 900_000);
      if (!dataUrl) return;
      withSelection(() => {
        run("insertHTML", `<img src="${dataUrl}" alt="" /><p><br></p>`);
      });
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    withSelection(() => {
      run("insertHTML", `<img src="${dataUrl}" alt="" /><p><br></p>`);
    });
  }

  return (
    <div className={`rte${disabled ? " disabled" : ""}`}>
      <div className="rte-toolbar" role="toolbar" aria-label="Formatting">
        <ToolBtn title="Bold" disabled={disabled} onClick={() => withSelection(() => run("bold"))}>
          <strong>B</strong>
        </ToolBtn>
        <ToolBtn
          title="Italic"
          disabled={disabled}
          onClick={() => withSelection(() => run("italic"))}
        >
          <em>I</em>
        </ToolBtn>
        <ToolBtn
          title="Underline"
          disabled={disabled}
          onClick={() => withSelection(() => run("underline"))}
        >
          <span className="rte-u">U</span>
        </ToolBtn>
        <span className="rte-sep" aria-hidden />
        <ToolBtn
          title="Bullet list"
          disabled={disabled}
          onClick={() => withSelection(() => run("insertUnorderedList"))}
        >
          •≡
        </ToolBtn>
        <ToolBtn
          title="Numbered list"
          disabled={disabled}
          onClick={() => withSelection(() => run("insertOrderedList"))}
        >
          1.
        </ToolBtn>
        <ToolBtn
          title="Nest list item"
          disabled={disabled}
          onClick={() => withSelection(() => run("indent"))}
        >
          »
        </ToolBtn>
        <ToolBtn
          title="Un-nest list item"
          disabled={disabled}
          onClick={() => withSelection(() => run("outdent"))}
        >
          «
        </ToolBtn>
        <span className="rte-sep" aria-hidden />
        <ToolBtn
          title="Font size"
          active={menu === "size"}
          disabled={disabled}
          onClick={() => setMenu(menu === "size" ? null : "size")}
        >
          Aa
        </ToolBtn>
        <ToolBtn
          title="Text color"
          active={menu === "color"}
          disabled={disabled}
          onClick={() => setMenu(menu === "color" ? null : "color")}
        >
          A▾
        </ToolBtn>
        <ToolBtn
          title="Highlight"
          active={menu === "highlight"}
          disabled={disabled}
          onClick={() => setMenu(menu === "highlight" ? null : "highlight")}
        >
          ▮
        </ToolBtn>
        <ToolBtn title="Clear formatting" disabled={disabled} onClick={clearHighlight}>
          Tx
        </ToolBtn>
        <span className="rte-sep" aria-hidden />
        <ToolBtn
          title="Add picture"
          disabled={disabled}
          onClick={() => fileRef.current?.click()}
        >
          Pic
        </ToolBtn>
        <ToolBtn
          title="Insert table"
          active={menu === "table"}
          disabled={disabled}
          onClick={() => setMenu(menu === "table" ? null : "table")}
        >
          Table
        </ToolBtn>
        <ToolBtn
          title="Insert code block"
          active={menu === "code"}
          disabled={disabled}
          onClick={() => setMenu(menu === "code" ? null : "code")}
        >
          Code
        </ToolBtn>
      </div>

      {menu === "size" && (
        <div className="rte-panel" role="group" aria-label="Font size">
          {FONT_SIZES.map((s) => (
            <button
              key={s.value}
              type="button"
              className="rte-chip"
              title={s.title}
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                withSelection(() => run("fontSize", s.value));
                setMenu(null);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {menu === "color" && (
        <div className="rte-panel" role="group" aria-label="Text color">
          {TEXT_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              className="rte-swatch"
              title={c.label}
              style={{ background: c.value }}
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                withSelection(() => run("foreColor", c.value));
                setMenu(null);
              }}
            />
          ))}
        </div>
      )}

      {menu === "highlight" && (
        <div className="rte-panel" role="group" aria-label="Highlight">
          {HIGHLIGHTS.map((c) => (
            <button
              key={c.value}
              type="button"
              className="rte-swatch"
              title={c.label}
              style={{ background: c.value }}
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyHighlight(c.value)}
            />
          ))}
          <button
            type="button"
            className="rte-chip"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              applyHighlight("transparent");
            }}
          >
            None
          </button>
        </div>
      )}

      {menu === "table" && (
        <div className="rte-panel rte-panel-form" role="group" aria-label="Insert table">
          <label>
            Rows
            <input
              type="number"
              min={1}
              max={8}
              value={tableRows}
              onChange={(e) => setTableRows(Number(e.target.value) || 1)}
            />
          </label>
          <label>
            Columns
            <input
              type="number"
              min={1}
              max={8}
              value={tableCols}
              onChange={(e) => setTableCols(Number(e.target.value) || 1)}
            />
          </label>
          <button type="button" className="rte-chip" disabled={disabled} onClick={insertTable}>
            Insert
          </button>
        </div>
      )}

      {menu === "code" && (
        <div className="rte-panel rte-panel-form" role="group" aria-label="Insert code block">
          <label>
            Language
            <input
              type="text"
              value={codeLang}
              onChange={(e) => setCodeLang(e.target.value)}
              placeholder="plaintext"
            />
          </label>
          <button type="button" className="rte-chip" disabled={disabled} onClick={insertCode}>
            Insert
          </button>
        </div>
      )}

      <div className="rte-surface">
        {blank && placeholder ? (
          <span className="rte-placeholder" aria-hidden>
            {placeholder}
          </span>
        ) : null}
        <div
          id={reactId}
          ref={editorRef}
          className="rte-editor"
          style={{ ["--rte-min-height" as string]: minHeight }}
          contentEditable={!disabled}
          role="textbox"
          aria-multiline="true"
          aria-label={ariaLabel || placeholder || "Editor"}
          suppressContentEditableWarning
          onInput={emit}
          onBlur={emit}
          onPaste={(e) => {
            e.preventDefault();
            const html = e.clipboardData.getData("text/html");
            const text = e.clipboardData.getData("text/plain");
            if (html) run("insertHTML", sanitizeHtml(html));
            else run("insertText", text);
            emit();
          }}
        />
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          void onPickImage(file);
        }}
      />
    </div>
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function compressImage(file: File, maxBytes: number): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, w, h);
    let quality = 0.85;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length > maxBytes * 1.37 && quality > 0.45) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    return dataUrl.length > maxBytes * 1.37 ? null : dataUrl;
  } catch {
    return null;
  }
}
