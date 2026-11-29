"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";
import type { EvidenceRatings, RatingDimension } from "@/lib/types";

function isUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

function EvidenceFact({ value }: { value: string }) {
  if (isUrl(value)) {
    return (
      <li className="break-all">
        ·{" "}
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-signal underline-offset-2 hover:underline"
        >
          {value}
        </a>
      </li>
    );
  }
  return <li className="break-all">· {value}</li>;
}

type DimEntry = {
  key: string;
  labelKey: MessageKey;
  dim: RatingDimension;
  fill: string;
};

const PETAL_FILLS = [
  "92, 225, 195",
  "201, 120, 42",
  "110, 168, 255",
  "90, 200, 220",
  "232, 150, 120",
  "125, 211, 160",
];

function MetricsVenn({
  dims,
  overall,
  overallLabel,
  factBackedLabel,
}: {
  dims: DimEntry[];
  overall: number;
  overallLabel: string;
  factBackedLabel: string;
}) {
  const size = 380;
  const cx = size / 2;
  const cy = size / 2;
  const petalR = 68;
  const orbit = 54;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto h-auto w-full max-w-[24rem] sm:max-w-lg"
      role="img"
      aria-label={`${overallLabel} ${overall}/5 · ${factBackedLabel}`}
    >
      {dims.map((entry, index) => {
        const angle = ((-90 + index * 60) * Math.PI) / 180;
        const x = cx + Math.cos(angle) * orbit;
        const y = cy + Math.sin(angle) * orbit;
        const strength = Math.max(0.12, Math.min(1, entry.dim.score / entry.dim.max));
        const opacity = 0.16 + strength * 0.4;
        return (
          <circle
            key={entry.key}
            cx={x}
            cy={y}
            r={petalR}
            fill={`rgba(${entry.fill}, ${opacity.toFixed(3)})`}
            stroke={`rgba(${entry.fill}, 0.9)`}
            strokeWidth={1.25}
          />
        );
      })}

      <circle
        cx={cx}
        cy={cy}
        r={42}
        fill="rgba(10, 14, 19, 0.92)"
        stroke="rgba(92, 225, 195, 0.55)"
        strokeWidth={1.5}
      />
      <text
        x={cx}
        y={cy - 4}
        textAnchor="middle"
        style={{
          fontSize: 22,
          fontWeight: 600,
          fill: "var(--ember, #c9782a)",
          fontFamily: "var(--font-display), ui-sans-serif",
        }}
      >
        {overall}
        <tspan style={{ fontSize: 12, fill: "#8a9bb0" }}>/5</tspan>
      </text>
      <text
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        style={{
          fontSize: 9,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          fill: "#8a9bb0",
          fontFamily: "ui-monospace, monospace",
        }}
      >
        {overallLabel}
      </text>

      {dims.map((entry, index) => {
        const angle = ((-90 + index * 60) * Math.PI) / 180;
        const scoreR = orbit + petalR * 0.22;
        const labelR = orbit + petalR + 18;
        const sx = cx + Math.cos(angle) * scoreR;
        const sy = cy + Math.sin(angle) * scoreR;
        const lx = cx + Math.cos(angle) * labelR;
        const ly = cy + Math.sin(angle) * labelR;
        const label = entry.dim.label || entry.key;
        const lines =
          label.length > 14
            ? [label.slice(0, Math.ceil(label.length / 2)).trim(), label.slice(Math.ceil(label.length / 2)).trim()]
            : [label];
        // Prefer word-aware wrap for long labels
        const words = label.split(/\s+/);
        const wrapped =
          words.length > 1 && label.length > 12
            ? (() => {
                const mid = Math.ceil(words.length / 2);
                return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
              })()
            : lines.length > 1
              ? lines
              : [label];
        return (
          <g key={`${entry.key}-label`}>
            <text
              x={sx}
              y={sy + 4}
              textAnchor="middle"
              style={{
                fontSize: 14,
                fontWeight: 600,
                fill: "#e8eef6",
                fontFamily: "var(--font-display), ui-sans-serif",
              }}
            >
              {entry.dim.score}
              <tspan style={{ fontSize: 10, fill: "#8a9bb0" }}>/{entry.dim.max}</tspan>
            </text>
            {wrapped.map((line, lineIndex) => (
              <text
                key={`${entry.key}-l${lineIndex}`}
                x={lx}
                y={ly + (lineIndex - (wrapped.length - 1) / 2) * 11}
                textAnchor="middle"
                style={{
                  fontSize: 9,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  fill: "#c5d0dc",
                  fontFamily: "ui-monospace, monospace",
                }}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function RatingsPanel({ ratings }: { ratings: EvidenceRatings }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const dims: DimEntry[] = [
    {
      key: "credibility",
      labelKey: "rating.credibility",
      dim: { ...ratings.credibility, label: t("rating.credibility") },
      fill: PETAL_FILLS[0],
    },
    {
      key: "recency",
      labelKey: "rating.recency",
      dim: { ...ratings.recency, label: t("rating.recency") },
      fill: PETAL_FILLS[1],
    },
    {
      key: "multiSources",
      labelKey: "rating.multiSources",
      dim: { ...ratings.multiSources, label: t("rating.multiSources") },
      fill: PETAL_FILLS[2],
    },
    {
      key: "crossReferenced",
      labelKey: "rating.crossReferenced",
      dim: { ...ratings.crossReferenced, label: t("rating.crossReferenced") },
      fill: PETAL_FILLS[3],
    },
    {
      key: "multiWitness",
      labelKey: "rating.multiWitness",
      dim: { ...ratings.multiWitness, label: t("rating.multiWitness") },
      fill: PETAL_FILLS[4],
    },
    {
      key: "scientificallySupported",
      labelKey: "rating.scientificallySupported",
      dim: {
        ...ratings.scientificallySupported,
        label: t("rating.scientificallySupported"),
      },
      fill: PETAL_FILLS[5],
    },
  ];

  return (
    <section className="mt-8 border-t border-line pt-5 sm:mt-10 sm:pt-6">
      <div>
        <h2 className="font-display text-xl font-medium text-ink sm:text-2xl">
          {t("detail.ratings")}
        </h2>
        <p className="mt-1 font-mono text-sm tabular-nums text-mist">
          {t("detail.overall")}{" "}
          <span className="text-ember">{ratings.overall}/5</span> ·{" "}
          {t("detail.factBacked")}
        </p>
      </div>

      <div className="mt-5 rounded-sm border border-line bg-panel/30 px-2 py-4 sm:px-4 sm:py-5">
        <MetricsVenn
          dims={dims}
          overall={ratings.overall}
          overallLabel={t("detail.overall")}
          factBackedLabel={t("detail.factBacked")}
        />
      </div>

      <div className="mt-4">
        <button
          type="button"
          className="touch-target w-full border border-line bg-panel px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-signal hover:text-signal sm:w-auto"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          {open ? t("detail.collapse") : t("detail.expand")}
        </button>

        {open ? (
          <div className="mt-4 space-y-4 border border-line bg-panel/40 p-4">
            {dims.map(({ key, labelKey, dim, fill }) => {
              const pct = Math.round((dim.score / dim.max) * 100);
              return (
                <div key={key} className="border-b border-line pb-4 last:border-b-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-mist">
                      <span
                        className="mr-2 inline-block h-2 w-2 rounded-full align-middle"
                        style={{ backgroundColor: `rgb(${fill})` }}
                        aria-hidden
                      />
                      {t(labelKey)}
                    </p>
                    <p className="font-display text-lg tabular-nums text-ink">
                      {dim.score}
                      <span className="text-sm text-mist">/{dim.max}</span>
                    </p>
                  </div>
                  <div className="mt-2 h-1 overflow-hidden bg-line">
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, rgb(${fill}), rgb(92, 225, 195))`,
                      }}
                    />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {dim.rationale}
                  </p>
                  {dim.evidence.length > 0 ? (
                    <ul className="mt-3 space-y-1 font-mono text-[11px] text-mist">
                      {dim.evidence.map((e) => (
                        <EvidenceFact key={e} value={e} />
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 font-mono text-[11px] text-mist">
                      {t("detail.noBacking")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
