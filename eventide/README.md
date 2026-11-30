# Eventide

Evening ritual for **work**, **financial freedom**, and **gratitude** — timed to Asia/Singapore.

## Daily rhythm

- **22:00 SGT** — write one work finish for tomorrow, one finance step, one gratitude
- **07:15 SGT** — revisit gratitudes from the past week (browser notification when Eventide is open)

## Severity & postpone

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
