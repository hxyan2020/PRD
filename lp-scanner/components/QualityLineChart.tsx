"use client";

import type { QualityChart } from "@/lib/quality-research";
import { ChartOriginBadge } from "@/components/ChartOriginBadge";

type Props = {
  chart: QualityChart;
};

function fmtDate(t: number): string {
  return new Date(t * 1000).toISOString().slice(0, 10);
}

function fmtPx(n: number): string {
  if (n >= 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (n >= 1) return n.toFixed(4);
  return n.toPrecision(4);
}

export function QualityLineChart({ chart }: Props) {
  const pts = chart.linePoints ?? [];
  if (!pts.length) {
    return (
      <div className="rounded-md border border-amber/30 bg-amber-soft/40 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber">{chart.title}</p>
          <ChartOriginBadge origin={chart.origin} />
        </div>
        <p className="mt-2 text-sm text-navy-2">{chart.analysis}</p>
      </div>
    );
  }

  const maxDraw = 200;
  const step = pts.length > maxDraw ? Math.ceil(pts.length / maxDraw) : 1;
  const drawn = step === 1 ? pts : pts.filter((_, i) => i % step === 0 || i === pts.length - 1);

  const padL = 52;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const w = 640;
  const h = 220;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  let yMin = Infinity;
  let yMax = -Infinity;
  for (const p of drawn) {
    if (p.v < yMin) yMin = p.v;
    if (p.v > yMax) yMax = p.v;
  }
  const yPad = (yMax - yMin) * 0.06 || yMax * 0.01 || 1;
  yMin -= yPad;
  yMax += yPad;
  const ySpan = yMax - yMin || 1;
  const yScale = (v: number) => padT + ((yMax - v) / ySpan) * plotH;
  const xScale = (i: number) => padL + (plotW * i) / Math.max(drawn.length - 1, 1);

  const path = drawn
    .map((p, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScale(p.v).toFixed(1)}`)
    .join(" ");

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => yMin + (ySpan * i) / ticks);
  const first = drawn[0]!;
  const last = drawn[drawn.length - 1]!;

  return (
    <div className="rounded-md border border-line bg-white/90 p-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal">{chart.title}</p>
            <ChartOriginBadge origin={chart.origin} />
          </div>
        </div>
        <p className="font-mono text-xs text-navy">
          {fmtDate(first.t)} → {fmtDate(last.t)} · {fmtPx(last.v)}
        </p>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-auto w-full" role="img" aria-label={chart.title}>
        {yTicks.map((v) => (
          <g key={v}>
            <line
              x1={padL}
              x2={w - padR}
              y1={yScale(v)}
              y2={yScale(v)}
              stroke="#e2e8f0"
              strokeWidth={1}
            />
            <text x={padL - 6} y={yScale(v) + 3} textAnchor="end" fontSize="9" fill="#64748b">
              {fmtPx(v)}
            </text>
          </g>
        ))}
        <path d={path} fill="none" stroke="#1d4ed8" strokeWidth={2} />
        {[0, Math.floor(drawn.length / 2), drawn.length - 1].map((i) => {
          if (i < 0 || i >= drawn.length) return null;
          const p = drawn[i]!;
          return (
            <text
              key={`x-${i}`}
              x={xScale(i)}
              y={h - 8}
              textAnchor="middle"
              fontSize="9"
              fill="#64748b"
            >
              {fmtDate(p.t).slice(2)}
            </text>
          );
        })}
      </svg>
      <p className="mt-2 text-xs leading-relaxed text-mist">{chart.analysis}</p>
    </div>
  );
}
