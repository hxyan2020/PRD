"use client";

import { useEffect, useState } from "react";
import type { GratitudeMorningDays } from "@/lib/gratitude";
import type { ScoreWeights } from "@/lib/score";
import {
  DEFAULT_OWNER_SETTINGS,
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

const SCORE_KEYS: { key: keyof ScoreWeights; label: string }[] = [
  { key: "must_do", label: "Must do" },
  { key: "P0", label: "P0" },
  { key: "P1", label: "P1" },
  { key: "P2", label: "P2" },
  { key: "P3", label: "P3" },
];

const GRATITUDE_KEYS: GratitudeSeverity[] = ["P0", "P1", "P2", "P3", "P4"];

export function SettingsWeights({
  settings,
  busy,
  onBusy,
  onError,
  onToast,
  onSaved,
}: Props) {
  const [scoreWeights, setScoreWeights] = useState<ScoreWeights>(
    settings?.scoreWeights ?? DEFAULT_OWNER_SETTINGS.scoreWeights,
  );
  const [gratitudeDays, setGratitudeDays] = useState<GratitudeMorningDays>(
    settings?.gratitudeMorningDays ?? DEFAULT_OWNER_SETTINGS.gratitudeMorningDays,
  );

  useEffect(() => {
    if (!settings) return;
    setScoreWeights(settings.scoreWeights);
    setGratitudeDays(settings.gratitudeMorningDays);
  }, [settings]);

  async function save() {
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          scoreWeights,
          gratitudeMorningDays: gratitudeDays,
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
    setScoreWeights({ ...DEFAULT_OWNER_SETTINGS.scoreWeights });
    setGratitudeDays({ ...DEFAULT_OWNER_SETTINGS.gratitudeMorningDays });
  }

  return (
    <div className="settings-weights">
      <div className="settings-weight-group">
        <h5>Score weights</h5>
        <p className="quiet-status">
          Points added to today’s score (starts at 0) when a journal completes — capped at 100.
        </p>
        <div className="settings-weight-grid" role="group" aria-label="Score weights by P level">
          {SCORE_KEYS.map(({ key, label }) => (
            <label key={key} className="settings-weight-field">
              <span>{label}</span>
              <input
                type="number"
                min={1}
                max={100}
                inputMode="numeric"
                disabled={busy}
                value={scoreWeights[key]}
                onChange={(e) =>
                  setScoreWeights((prev) => ({
                    ...prev,
                    [key]: e.target.value === "" ? prev[key] : Number(e.target.value),
                  }))
                }
                aria-label={`${label} score weight`}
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
                type="number"
                min={1}
                max={365}
                inputMode="numeric"
                disabled={busy}
                value={gratitudeDays[key]}
                onChange={(e) =>
                  setGratitudeDays((prev) => ({
                    ...prev,
                    [key]: e.target.value === "" ? prev[key] : Number(e.target.value),
                  }))
                }
                aria-label={`${key} gratitude mornings`}
              />
              <span className="settings-weight-unit">mornings</span>
            </label>
          ))}
        </div>
      </div>

      <div className="cta-row settings-weight-actions">
        <button type="button" className="btn-primary" disabled={busy} onClick={() => void save()}>
          {busy ? "Saving…" : "Save weights"}
        </button>
        <button type="button" className="btn-secondary" disabled={busy} onClick={resetDefaults}>
          Reset defaults
        </button>
      </div>
    </div>
  );
}
