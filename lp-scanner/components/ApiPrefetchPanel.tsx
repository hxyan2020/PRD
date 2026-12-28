"use client";

import { useI18n } from "@/lib/i18n/context";
import {
  accessLabel,
  type ApiPrefetchInventory,
} from "@/lib/quality-api-gates";

type Props = {
  inventory: ApiPrefetchInventory;
  compact?: boolean;
};

export function ApiPrefetchPanel({ inventory, compact }: Props) {
  const { t, locale } = useI18n();
  const groups: { key: "open" | "closed" | "paid"; items: typeof inventory.open }[] = [
    { key: "open", items: inventory.open },
    { key: "closed", items: inventory.closed },
    { key: "paid", items: inventory.paid },
  ];

  return (
    <div
      className={`rounded-md border px-3 py-3 ${
        compact ? "border-teal/30 bg-teal-soft/20" : "border-line bg-white/90"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">
        {t("quality.prefetch.title")}
      </p>
      <p className="mt-1 text-sm text-navy-2">{inventory.summaryLine}</p>
      <div className={`mt-2 grid gap-2 ${compact ? "" : "sm:grid-cols-3"}`}>
        {groups.map((g) => (
          <div key={g.key} className="rounded border border-line/70 bg-foam/70 px-2 py-2">
            <p className="text-[11px] font-semibold text-navy">
              {accessLabel(g.key, locale)}
              <span className="ml-1 font-mono text-mist">({g.items.length})</span>
            </p>
            {g.items.length === 0 ? (
              <p className="mt-1 text-[11px] text-mist">—</p>
            ) : (
              <ul className="mt-1 max-h-28 space-y-1 overflow-y-auto text-[11px]">
                {g.items.slice(0, compact ? 4 : 12).map((item) => (
                  <li key={item.id} className="leading-snug">
                    <span className="text-navy-2">{item.name}</span>
                    {item.url ? (
                      <a
                        href={item.url}
                        target={item.url.startsWith("http") ? "_blank" : undefined}
                        rel={item.url.startsWith("http") ? "noreferrer" : undefined}
                        className="mt-0.5 block break-all text-teal underline-offset-2 hover:underline"
                      >
                        {item.url}
                      </a>
                    ) : null}
                    {!item.ok && item.howToGet ? (
                      <span className="mt-0.5 block text-amber">{item.howToGet}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
