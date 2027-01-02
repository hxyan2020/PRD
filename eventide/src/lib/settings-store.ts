import { sql } from "./db";
import {
  DEFAULT_OWNER_SETTINGS,
  normalizeGratitudeMorningDays,
  normalizeOwnerSettings,
  normalizeScoreWeights,
  type OwnerSettings,
} from "./settings";
import { DEFAULT_GRATITUDE_MORNING_DAYS } from "./gratitude";
import { DEFAULT_SCORE_WEIGHTS } from "./score";

type SettingsRow = {
  owner_key: string;
  score_weights: unknown;
  gratitude_morning_days: unknown;
  updated_at: string;
};

function rowToSettings(row: SettingsRow | undefined): OwnerSettings {
  if (!row) {
    return {
      scoreWeights: { ...DEFAULT_SCORE_WEIGHTS },
      gratitudeMorningDays: { ...DEFAULT_GRATITUDE_MORNING_DAYS },
    };
  }
  return {
    scoreWeights: normalizeScoreWeights(row.score_weights),
    gratitudeMorningDays: normalizeGratitudeMorningDays(row.gratitude_morning_days),
  };
}

export async function loadOwnerSettings(owner: string): Promise<OwnerSettings> {
  const rows = await sql<SettingsRow>(
    `select owner_key, score_weights, gratitude_morning_days, updated_at
     from owner_settings where owner_key = $1`,
    [owner],
  );
  return rowToSettings(rows[0]);
}

export async function saveOwnerSettings(
  owner: string,
  next: OwnerSettings,
): Promise<OwnerSettings> {
  const settings = normalizeOwnerSettings(next);
  await sql(
    `insert into owner_settings (owner_key, score_weights, gratitude_morning_days, updated_at)
     values ($1, $2::jsonb, $3::jsonb, now())
     on conflict (owner_key) do update set
       score_weights = excluded.score_weights,
       gratitude_morning_days = excluded.gratitude_morning_days,
       updated_at = now()`,
    [owner, JSON.stringify(settings.scoreWeights), JSON.stringify(settings.gratitudeMorningDays)],
  );
  return settings;
}

export { DEFAULT_OWNER_SETTINGS };
