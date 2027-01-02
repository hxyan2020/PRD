"use client";

import { useEffect, useState } from "react";
import type { GratitudeMorningDays } from "@/lib/gratitude";
import type { ScoreWeights } from "@/lib/score";
import {
  DEFAULT_OWNER_SETTINGS,
  normalizeGratitudeMorningDays,
  normalizeScoreWeights,
  type OwnerSettings,
} from "@/lib/settings";
import type { GratitudeSeverity } from "@/lib/types";

type Props = {
  settings: OwnerSettings | null;
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (v: string | null) => void;
  onToast: (v: string | null) => void;
  onSaved: (settings: OwnerSettings) => void | Promise<void>;
};

/** Settings UI only edits P0–P3; must-do / P4 stay as stored defaults under the hood. */
const SCORE_KEYS: { key: Exclude<keyof ScoreWeights, "must_do">; label: string }[] = [
  { key: "P0", label: "P0" },
  { key: "P1", label: "P1" },
  { key: "P2", label: "P2" },
  { key: "P3", label: "P3" },
];

const GRATITUDE_KEYS: Exclude<GratitudeSeverity, "P4">[] = ["P0", "P1", "P2", "P3"];

type ScoreDraft = Record<(typeof SCORE_KEYS)[number]["key"], string>;
type GratitudeDraft = Record<(typeof GRATITUDE_KEYS)[number], string>;

function scoreDraftFrom(weights: ScoreWeights): ScoreDraft {
  return {
    P0: String(weights.P0),
    P1: String(weights.P1),
    P2: String(weights.P2),
    P3: String(weights.P3),
  };
}

function gratitudeDraftFrom(days: GratitudeMorningDays): GratitudeDraft {
  return {
    P0: String(days.P0),
    P1: String(days.P1),
    P2: String(days.P2),
    P3: String(days.P3),
  };
}

function parseOptionalInt(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (trimmed === "") return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
}

export function SettingsWeights({
  settings,
  busy,
  onBusy,
  onError,
  onToast,
  onSaved,
}: Props) {
  const baseScores = settings?.scoreWeights ?? DEFAULT_OWNER_SETTINGS.scoreWeights;
  const baseDays = settings?.gratitudeMorningDays ?? DEFAULT_OWNER_SETTINGS.gratitudeMorningDays;
  const [scoreDraft, setScoreDraft] = useState<ScoreDraft>(() => scoreDraftFrom(baseScores));
  const [gratitudeDraft, setGratitudeDraft] = useState<GratitudeDraft>(() =>
    gratitudeDraftFrom(baseDays),
  );
  const [mustDoWeight, setMustDoWeight] = useState(baseScores.must_do);
  const [p4Days, setP4Days] = useState(baseDays.P4);

  useEffect(() => {
    if (!settings) return;
    setScoreDraft(scoreDraftFrom(settings.scoreWeights));
    setGratitudeDraft(gratitudeDraftFrom(settings.gratitudeMorningDays));
    setMustDoWeight(settings.scoreWeights.must_do);
    setP4Days(settings.gratitudeMorningDays.P4);
  }, [settings]);

  function buildScoreWeights(): ScoreWeights {
    return normalizeScoreWeights({
      must_do: mustDoWeight,
      P0: parseOptionalInt(scoreDraft.P0),
      P1: parseOptionalInt(scoreDraft.P1),
      P2: parseOptionalInt(scoreDraft.P2),
      P3: parseOptionalInt(scoreDraft.P3),
    });
  }

  function buildGratitudeDays(): GratitudeMorningDays {
    return normalizeGratitudeMorningDays({
      P0: parseOptionalInt(gratitudeDraft.P0),
      P1: parseOptionalInt(gratitudeDraft.P1),
      P2: parseOptionalInt(gratitudeDraft.P2),
      P3: parseOptionalInt(gratitudeDraft.P3),
      P4: p4Days,
    });
  }

  async function save() {
    onBusy(true);
    onError(null);
    try {
      const scoreWeights = buildScoreWeights();
      const gratitudeMorningDays = buildGratitudeDays();
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          scoreWeights,
          gratitudeMorningDays,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not save settings.");
        return;
      }
      onToast(json.message || "Settings saved.");
      await onSaved(json.settings as OwnerSettings);
    } finally {
      onBusy(false);
    }
  }

  function resetDefaults() {
    const defaults = DEFAULT_OWNER_SETTINGS;
    setScoreDraft(scoreDraftFrom(defaults.scoreWeights));
    setGratitudeDraft(gratitudeDraftFrom(defaults.gratitudeMorningDays));
    setMustDoWeight(defaults.scoreWeights.must_do);
    setP4Days(defaults.gratitudeMorningDays.P4);
  }

  return (
    <div className="settings-weights">
      <div className="settings-weight-group">
        <h5>Scores</h5>
        <p className="quiet-status">
          Points added to today’s score (starts at 0) when a journal completes — capped at 100.
        </p>
        <div className="settings-weight-grid" role="group" aria-label="Scores by P level">
          {SCORE_KEYS.map(({ key, label }) => (
            <label key={key} className="settings-weight-field">
              <span>{label}</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                disabled={busy}
                value={scoreDraft[key]}
                onChange={(e) => {
                  const next = e.target.value.replace(/[^\d]/g, "");
                  setScoreDraft((prev) => ({ ...prev, [key]: next }));
                }}
                aria-label={`${label} score`}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="settings-weight-group">
        <h5>Gratitude lasting duration</h5>
        <p className="quiet-status">How many mornings each rank stays in morning light.</p>
        <div
          className="settings-weight-grid"
          role="group"
          aria-label="Gratitude morning durations"
        >
          {GRATITUDE_KEYS.map((key) => (
            <label key={key} className="settings-weight-field">
              <span>{key}</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                disabled={busy}
                value={gratitudeDraft[key]}
                onChange={(e) => {
                  const next = e.target.value.replace(/[^\d]/g, "");
                  setGratitudeDraft((prev) => ({ ...prev, [key]: next }));
                }}
                aria-label={`${key} gratitude mornings`}
              />
              <span className="settings-weight-unit">mornings</span>
            </label>
          ))}
        </div>
      </div>

      <div className="cta-row settings-weight-actions">
        <button type="button" className="btn-primary" disabled={busy} onClick={() => void save()}>
          {busy ? "Saving…" : "Save scores"}
        </button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={resetDefaults}>
          Reset defaults
        </button>
      </div>
    </div>
  );
}
