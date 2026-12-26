import type { ReactNode } from "react";
import {
  flagForLanguageCode,
  flagSvgUrl,
  localeMetaForLanguage,
} from "@/lib/i18n/locales";

type Size = "xs" | "sm" | "md";

const SIZE: Record<Size, { width: number; height: number; className: string }> = {
  xs: { width: 16, height: 12, className: "h-3 w-4" },
  sm: { width: 22, height: 16, className: "h-4 w-[22px]" },
  md: { width: 28, height: 20, className: "h-5 w-7" },
};

/** National flag icon for an ISO language code (e.g. "de" → German flag). */
export function LanguageFlag({
  code,
  size = "sm",
  className = "",
}: {
  code: string;
  size?: Size;
  className?: string;
}) {
  const flag = flagForLanguageCode(code);
  if (!flag) return null;
  const dims = SIZE[size];
  const meta = localeMetaForLanguage(code);
  const label = meta?.name || code.toUpperCase();

  return (
    // eslint-disable-next-line @next/next/no-img-element -- national flag SVG from flagcdn
    <img
      src={flagSvgUrl(flag)}
      alt=""
      title={label}
      width={dims.width}
      height={dims.height}
      loading="lazy"
      decoding="async"
      className={`${dims.className} shrink-0 border border-line object-cover ${className}`.trim()}
    />
  );
}

/** Flag + uppercase language code chip. */
export function LanguageCode({
  code,
  size = "sm",
  className = "",
}: {
  code: string;
  size?: Size;
  className?: string;
}) {
  const normalized = (code || "").trim();
  if (!normalized) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono uppercase tracking-wider ${className}`.trim()}
    >
      <LanguageFlag code={normalized} size={size} />
      <span>{normalized}</span>
    </span>
  );
}

/** Row of language codes each with a leading flag. */
export function LanguageCodeList({
  codes,
  size = "sm",
  className = "",
  separator = null,
}: {
  codes: string[];
  size?: Size;
  className?: string;
  separator?: ReactNode;
}) {
  const unique = [...new Set(codes.map((c) => c.trim()).filter(Boolean))];
  if (unique.length === 0) return <span className={className}>—</span>;
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`.trim()}>
      {unique.map((code, index) => (
        <span key={code} className="inline-flex items-center gap-1.5">
          {index > 0 && separator != null ? (
            <span className="text-mist" aria-hidden>
              {separator}
            </span>
          ) : null}
          <LanguageCode code={code} size={size} />
        </span>
      ))}
    </span>
  );
}
