# Eventide

Evening ritual timed to Asia/Singapore — journals across five life categories, ranked gratitude, and postpone-to-backlog.

## Categories

- Freedom
- Work & learn
- Relationship
- Health
- Experience

## Daily rhythm

- **22:00 SGT** — journals on Start (any categories); ranked gratitude on the Gratitude page
- **07:15 SGT** — active gratitude queue by rank window
- **Friday 17:00 SGT** — week review push: completed task count + gratitude lodged Mon–Fri
- **Daily score** — starts at **0**; each completed journal adds its must-do / P-level score points; theme red ≤60, yellow 61–85, green 86–100
- **Score journal** — each SGT day is upserted into `daily_score_journal` and kept as full history
- **Rich journal editor** — OwnLab-notes-style toolbar on Start (bold, italic, underline, lists, nest/un-nest, font size, text color, highlight, clear, picture, table, code).
- **Pages + menu bar** — Home (Friday week review card · dismiss with × · latest cooling gratitude preview · Today/Tomorrow · day journal), Start (open journals + backlog + task composer + morning light), Gratitude (write + cooling window), Cheer ups, Worries, Work time, Finished, Settings — each with a line icon in the desktop bar and mobile drawer. Categories, scores, and gratitude durations are managed on Settings. `/evening`, `/intentions`, `/backlog`, and `/activity` redirect to `/start`; `/manage` and `/guide` redirect to Settings; `/day-journal` and `/scores` redirect to Home.
- **Sign in** — email + password (cookie session), or Cursor identity when opened as a private Cursor app

## Gratitude ranking

| Rank | Mornings |
|------|----------|
| P0   | 28       |
| P1   | 21       |
| P2   | 14       |
| P3   | 7        |
| P4   | 1        |

## Postpone → backlog → today’s must

1. Postpone a scheduled journal (+1 day; severity climbs after 3 slips).
2. Write backlog lines for that category.
3. Eventide **recommends** other backlog items in the same category to mark as **today’s must**.

## Things that cheer me up

A living list of what you love to do — or find worth loving — with an optional “why”. Add, edit, or remove anytime (separate from ranked gratitude).

## Worry corner

Write down worries. For each one, add **things you can do** and/or **things that are out of your control**.

## Before work

Mark any open journal as **before work** so it lands in its own list ahead of due-today / upcoming — for the things you want done before the workday starts. Toggle from the task row on Start.

## Deploy (Vercel)

**Production:** https://eventide-red-iota.vercel.app  
(`eventide.vercel.app` was already taken on Vercel; this project’s production alias is `eventide-red-iota`.)

```bash
cd eventide
# Permanent production deploy (requires `vercel login` or VERCEL_TOKEN):
npx vercel deploy --prod --yes --project eventide --create-if-missing
# or: bash scripts/deploy-vercel.sh

# Anonymous preview (temporary *.tmp.now; claim from the printed claim URL):
npx vercel deploy --temporary --yes
```

`vercel.json` lives in this folder. Local `.vercel/` is gitignored (claim tokens / project link).

Production uses Neon Postgres via `DATABASE_URL` (connected as `eventide-db` on the Vercel project). Without `DATABASE_URL`, Eventide falls back to PGlite (ephemeral on Vercel `/tmp`).

## Local

```bash
npm install
npm run dev
npm test
```
