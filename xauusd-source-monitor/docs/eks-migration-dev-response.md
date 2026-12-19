# Response to `eks-migration-dev-changes.md`

**For:** Ming Loon Gwee / Hytech EKS migration review  
**App:** `price-alarm-monitoring` (quote desk + Lark)  
**Date:** 2026-12-18 (SGT)  
**Code tip:** Node server + Dockerfile, Quote API poll-all, SGT hourly peer Lark, env-only Lark chat IDs

Companion to `docs/eks-migration-dev-changes.md`. This is the app-side status: what we changed, what we left alone (and why), and what still needs a team decision or ops action.

---

## Changed (Must / done)

| Item | Status | Where / notes |
| --- | --- | --- |
| Long-running Node entry (serve `dist/` + `/api/*`) | Done | `server/index.ts`, `npm run start` |
| Node 22 + Dockerfile (one process) | Done | `Dockerfile`, `package.json` `engines` |
| Listen on `PORT` (default 3000) | Done | `server/index.ts` |
| `GET /healthz` | Done | `server/index.ts` |
| Apply SPA / API routing (vercel.json rewrites equivalent) | Done | `server/index.ts` |
| Durable state → S3 (`STATE_S3_BUCKET`) | Done | `api/lark/_lib/durableJson.ts`; prod requires bucket |
| No Vercel Blob / no Vercel Cron dependency for EKS path | Done | S3 + Bearer cron |
| Cron auth: `Authorization: Bearer $CRON_SECRET` | Done | `api/lark/_lib/cronAuth.ts` (Vercel cron header ignored on EKS path) |
| Detached work without `@vercel/functions` `waitUntil` | Done | `api/lark/_lib/background.ts` + SIGTERM drain |
| Prod require `LARK_VERIFICATION_TOKEN` | Done | Server boot check; Encrypt Key stay **OFF** |
| Prod require `LARK_APP_ID` / `LARK_APP_SECRET` | Done | Existing + boot checks |
| Hardcoded Lark `oc_*` chat IDs removed | Done | `api/lark/_lib/chatTargets.ts` — env only; warn if unset |
| Health runtime not reported as `vercel` | Done | `api/lark-health.ts` → `runtime: 'node'` |
| Selftests for EKS / chat targets | Done | `scripts/eks-runtime-selftest.mjs`, `lark-chat-targets-selftest.mjs`, … |

---

## Not changed — with reason

| Item | Hytech wording | Why left as-is |
| --- | --- | --- |
| Lark **Encrypt Key** / request decrypt | Recommended / follow-up | Must is verification token (done). Enabling Encrypt without decrypt breaks the webhook. Keep Encrypt Key **OFF**. |
| `QUOTE_OPS_BASE` still external | Explicit exception if quote-ops not migrated | Quote-ops is out of this app’s EKS cutover; changing it would break KB/RAG. |
| Git history not rewritten | Ops practice | Tree cleaned of secrets; rewrite is destructive. **Ops must rotate** App Secret + desk token in console/gateway. |
| Keep `cron-tick` | Suggest delete *or* keep as sole cron entry | Still used as fan-out/watchdog while independent crons exist. Needs team pick before delete. |
| Keep `weekly-demo` | Confirm if still needed | Product schedule job; not a Must remove. |
| No Blob→S3 **data** migration script | Must migrate storage *code* (done) | Cold start vs one-time export has ops impact (re-DM bot, possible duplicate dailies, lost PA history). Needs go/no-go. |
| Keep multi-LLM providers | Confirm which to keep | Trimming keys without knowing prod usage can break desk chat. |
| Multi-replica dedupe still `/tmp` | Required only if >1 replica | Doc assumes one replica. Fine until HA is planned. |
| No live S3 / live Lark send in CI | Verify where possible | Selftests cover auth/challenge/SIGTERM; live AWS/Lark needs prod network/creds. |
| Demo passwords still in `users.ts` | Tied to §3 Web UI protection | Correct until UI protection is chosen; not real auth. Desk is **not** internet-safe until that decision lands. |

---

## Team decisions still open

Please confirm on Lark / in a follow-up to this doc:

1. **Web UI protection** — gateway auth, IP allowlist, or keep demo login (demo creds stay until then).
2. **Blob → S3 historical data** — cold start vs one-time migrate script.
3. **LLM providers** — which API keys to keep in staging/prod.
4. **`cron-tick` / `weekly-demo`** — keep, replace, or delete.
5. **Secret rotation** — App Secret + any leaked desk/gateway tokens (cannot be done from app code alone).

---

## Ops env checklist (EKS)

Set at least:

| Variable | Notes |
| --- | --- |
| `STATE_S3_BUCKET` | Required in production |
| `PUBLIC_BASE_URL` / `INTERNAL_BASE_URL` | Public + in-cluster |
| `LARK_APP_ID` / `LARK_APP_SECRET` | Required |
| `LARK_VERIFICATION_TOKEN` | Required; Encrypt Key OFF in Lark console |
| `CRON_SECRET` / `DESK_GATEWAY_TOKEN` | Cron + desk |
| `PRICE_ALARM_ALLOW_PRIVATE_URL=1` | If Quote API is private/LAN |
| `LARK_*_CHAT_ID` | Market / daily / weekly / nudge / alert targets (no hardcoded fallback) |

Build:

```bash
docker build -t price-alarm-monitoring .
```

---

## Soft nit (optional)

Doc examples used `runtime: 'server'`; health reports `runtime: 'node'`. Intent met (not `vercel`). Exact string is cosmetic only.
