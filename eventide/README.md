# Eventide

Evening ritual for **work**, **financial freedom**, and **gratitude** — timed to Asia/Singapore.

## Daily rhythm

- **22:00 SGT** — write one work finish for tomorrow, one finance step, one ranked gratitude
- **07:15 SGT** — morning queue of active gratitudes (browser notification when Eventide is open)

## Gratitude ranking (replaces “past week”)

| Rank | Mornings it resurfaces |
|------|-------------------------|
| P0   | 28                      |
| P1   | 21                      |
| P2   | 14                      |
| P3   | 7                       |
| P4   | 1                       |

Windows start the morning after you write the entry.

## Severity & postpone (work / finance)

Each postpone slides a task by one day. After **three** slips, the fourth day escalates:

| From | After 3 postpones |
|------|-------------------|
| P3   | → P2              |
| P2   | → P1              |
| P1   | → P0              |
| P0   | → **must do**     |

Must-do tasks cannot be postponed again.

## Local

```bash
npm install
npm run dev    # http://127.0.0.1:3456  (PGlite, simulated Cursor identity)
npm test
```

Published apps get Postgres via `cursor-app.json` and private/team Cursor sign-in.
