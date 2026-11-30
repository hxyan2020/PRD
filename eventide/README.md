# Eventide

Evening ritual timed to Asia/Singapore — intentions across five life categories, ranked gratitude, and backlog after postpone.

## Categories

- Freedom
- Work & learn
- Relationship
- Health
- Experience

## Daily rhythm

- **22:00 SGT** — intentions (any categories) + ranked gratitude
- **07:15 SGT** — active gratitude queue by rank window
- **Friday 17:00 SGT** — week review push: completed task count + gratitude lodged Mon–Fri
- **Daily score** — severity-weighted completion (must-do / P0–P3); theme red ≤60, yellow 61–85, green 86–100
- **Score journal** — each SGT day is upserted into `daily_score_journal` and kept as full history

## Gratitude ranking

| Rank | Mornings |
|------|----------|
| P0   | 28       |
| P1   | 21       |
| P2   | 14       |
| P3   | 7        |
| P4   | 1        |

## Postpone → backlog → today’s must

1. Postpone a scheduled intention (+1 day; severity climbs after 3 slips).
2. Write backlog lines for that category.
3. Eventide **recommends** other backlog items in the same category to mark as **today’s must**.

## Local

```bash
npm install
npm run dev
npm test
```
