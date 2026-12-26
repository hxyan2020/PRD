"use client";

import type { QualityChart } from "@/lib/quality-research";
import { ChartOriginBadge } from "@/components/ChartOriginBadge";

type Props = {
  chart: QualityChart;
};

export function QualityTableChart({ chart }: Props) {
  const headers = chart.tableHeaders ?? [];
  const rows = chart.tableRows ?? [];
  return (
    <div className="rounded-md border border-line bg-white/90 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal">{chart.title}</p>
        <ChartOriginBadge origin={chart.origin} />
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-0 border-collapse text-left text-sm sm:min-w-[280px]">
          {headers.length > 0 && (
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wide text-mist">
                {headers.map((h) => (
                  <th key={h} className="px-2 py-1.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-line/60 text-navy-2">
                {row.map((cell, j) => (
                  <td key={j} className="px-2 py-1.5 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-mist">{chart.analysis}</p>
    </div>
  );
}
