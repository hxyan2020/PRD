"use client";

import { ChartOriginBadge } from "@/components/ChartOriginBadge";
import type { QualityChart } from "@/lib/quality-research";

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

/**
 * SVG candlestick chart for historical OHLC used in quoting-quality analysis.
 */
export function QualityCandleChart({ chart }: Props) {
  const bars = chart.candles ?? [];
  if (!bars.length) {
    return (
      <div className="rounded-md border border-amber/30 bg-amber-soft/40 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber">{chart.title}</p>
        <p className="mt-2 text-sm text-navy-2">{chart.analysis}</p>
      </div>
    );
  }

  // Downsample for display if very dense (keep visual readable)
  const maxDraw = 180;
  const step = bars.length > maxDraw ? Math.ceil(bars.length / maxDraw) : 1;
  const drawn = step === 1 ? bars : bars.filter((_, i) => i % step === 0 || i === bars.length - 1);

  const padL = 52;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const w = 640;
  const h = 260;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  let yMin = Infinity;
  let yMax = -Infinity;
  for (const b of drawn) {
    if (b.l < yMin) yMin = b.l;
    if (b.h > yMax) yMax = b.h;
  }
  const yPad = (yMax - yMin) * 0.04 || yMax * 0.01 || 1;
  yMin -= yPad;
  yMax += yPad;
  const ySpan = yMax - yMin || 1;

  const slot = plotW / Math.max(drawn.length, 1);
  const bodyW = Math.max(1.5, Math.min(8, slot * 0.62));

  const yScale = (v: number) => padT + ((yMax - v) / ySpan) * plotH;
  const xCenter = (i: number) => padL + slot * i + slot / 2;

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => yMin + (ySpan * i) / ticks);

  const first = bars[0]!;
  const last = bars[bars.length - 1]!;
  const meta = chart.candleMeta;

  return (
    <div className="rounded-md border border-line bg-white/90 p-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal">{chart.title}</p>
            <ChartOriginBadge origin={chart.origin} />
          </div>
          {meta && (
            <p className="mt-0.5 text-[11px] text-mist">
              {meta.source} · {meta.interval} · {meta.bars} bars
              {meta.from && meta.to ? ` · ${meta.from} → ${meta.to}` : ""}
            </p>
          )}
        </div>
        <p className="font-mono text-xs text-navy">
          {fmtDate(first.t)} → {fmtDate(last.t)} · close {fmtPx(last.c)}
        </p>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mt-2 h-auto w-full"
        role="img"
        aria-label={chart.title}
      >
        {/* grid + y labels */}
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

        {drawn.map((b, i) => {
          const x = xCenter(i);
          const up = b.c >= b.o;
          const color = up ? "#15803d" : "#b91c1c";
          const yO = yScale(b.o);
          const yC = yScale(b.c);
          const yH = yScale(b.h);
          const yL = yScale(b.l);
          const bodyTop = Math.min(yO, yC);
          const bodyH = Math.max(1, Math.abs(yC - yO));
          return (
            <g key={`${b.t}-${i}`}>
              <line x1={x} x2={x} y1={yH} y2={yL} stroke={color} strokeWidth={1} />
              <rect
                x={x - bodyW / 2}
                y={bodyTop}
                width={bodyW}
                height={bodyH}
                fill={color}
                opacity={0.92}
              />
            </g>
          );
        })}

        {/* x labels: start / mid / end */}
        {[0, Math.floor(drawn.length / 2), drawn.length - 1].map((i) => {
          if (i < 0 || i >= drawn.length) return null;
          const b = drawn[i]!;
          return (
            <text
              key={`x-${i}`}
              x={xCenter(i)}
              y={h - 8}
              textAnchor="middle"
              fontSize="9"
              fill="#64748b"
            >
              {fmtDate(b.t).slice(2)}
            </text>
          );
        })}
      </svg>

      {meta?.note && <p className="mt-1 text-[11px] text-amber">{meta.note}</p>}
      {meta?.sourceUrl && (
        <p className="mt-1 text-[11px]">
          <a
            href={meta.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="break-all text-teal underline-offset-2 hover:underline"
          >
            {meta.sourceUrl}
          </a>
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-mist">{chart.analysis}</p>
    </div>
  );
}
