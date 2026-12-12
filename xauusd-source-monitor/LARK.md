# V Exchange Risk Copilot — Lark bot

The **web desk stays live** (`/#/investigate`, Market, Skills, KB, Stats).  
This adds a parallel **Lark / Feishu** interaction surface on the same Vercel project.

Public host: `https://vex-llm-proxy.vercel.app`  
Webhook: `https://vex-llm-proxy.vercel.app/api/lark/event`

## Minimum to enable live conversation

You only need to provide **two secrets** (never paste into chat/PR):

| Secret | Where |
|--------|--------|
| `LARK_APP_ID` | Vercel project **`vex-llm-proxy`** → Settings → Environment Variables → Production |
| `LARK_APP_SECRET` | same |

Then in **Lark / Feishu Developer Console** (required — without this, DMs stay silent):

1. Enable **Bot** capability.
2. **Event Subscription** mode = **将事件发送至开发者服务器 / Send to developer’s server**  
   (**Do not** use 长连接 / long connection — Vercel cannot receive that.)
3. Event Request URL → `https://vex-llm-proxy.vercel.app/api/lark/event` → **Save** and pass URL verification.
4. Subscribe: `im.message.receive_v1`, `card.action.trigger`.
5. **Card Request URL（消息卡片请求网址）** → same host, either  
   `https://vex-llm-proxy.vercel.app/api/lark/event` **or**  
   `https://vex-llm-proxy.vercel.app/api/lark/card`  
   → Save / verify.  
   If this is empty, Feishu shows **“Card callback isn't configured”** when tapping buttons.  
   Investigation cards ship **callback buttons** (`已完成此步` / `生成排查报告` / `结束归档` / `复盘清单`); text commands remain as fallback.
6. Permissions: `im:message` / send-as-bot; image resources if you want OCR.
7. **Leave Encrypt Key OFF / empty**.
8. Verification Token: optional.
9. **Publish** the app version → open DM → send `Hi`.

Check readiness:

```bash
curl -sS https://vex-llm-proxy.vercel.app/api/lark/event
# want: readyForConversation=true AND eventsDelivered=true after you message the bot
```

If `eventsDelivered` stays `false` after messaging, the Request URL is still wrong or long-connection mode is selected.

`OPENAI_API_KEY` is already on the host (`hasOpenAI: true`) — better answers + image OCR. Rules/RAG still work without it.

## Optional env (not required for first conversation)

| Name | When needed |
|------|-------------|
| `LARK_VERIFICATION_TOKEN` | If you set a Verification Token in the Lark console |
| `LARK_BOT_OPEN_ID` | Rare — auto-fetched after ID/secret work; only set if @ matching misfires |
| `LARK_API_HOST` | International Lark: `https://open.larksuite.com` (default is `https://open.feishu.cn`) |
| `LARK_REPLY_ALL_GROUP=1` | Reply to every group message without @ (not recommended) |

**Group (many participants) behaviour:**
- **Alert posts** (monitoring card / alert paste, including from other apps) → captured and **investigation starts automatically** (no `@` needed).
- **Other chat** → ignored unless someone **@ the bot**.
- The group shares one investigation session so later `@bot` replies continue the same case.
| `LARK_ENCRYPT_KEY` | **Do not use** until decrypt is implemented — keep Encrypt Key off |
| `DESK_GATEWAY_TOKEN` | Protects desk smoke `/api/lark/incidents` only; unrelated to Lark chat |
| `LARK_ADMIN_OPEN_ID` | **Required for weekly + token-usage DM / group @mention** — Yan Haixiang’s Feishu `open_id` |
| `LARK_YAN_ONLY_PUSH` | **Default `1` (test mode)** — interactive replies / most pushes go to Yan’s `open_id` DM only. **Exempt:** scheduled **每日早报** can still post to the risk group (`allowGroup`). Set `0` to restore group delivery for everything |
| `LARK_OSC_GROUP_PUSH` | **Default `0` (paused)** — 震荡行情 cron still evaluates, but **does not post to the group** until set to `1` |
| `LARK_TOKEN_USAGE_CHAT_ID` | Optional Yan DM chat for daily Token report (falls back to `LARK_MARKET_CHAT_ID`) |
| `LARK_TOKEN_USAGE_START` | Optional override for Token report start (default `18:00` SGT) |
| `LARK_ADMIN_EMAIL` | Optional fallback to resolve open_id via Contact API |
| `CRON_SECRET` | Optional; Vercel Cron Authorization bearer for cron routes |

## Cron reliability (must-read)

**Schedules (not legacy Cron Jobs):** `vercel.json` uses the `schedules`
block (with `"requestMethod": "GET"`). Legacy `crons` was silent for this
project after Vercel’s Schedules migration — empty Schedules list meant
**zero** morning/health fires until migrated. Confirm in Dashboard →
Schedules that `cron-tick` / `cron-health` / `daily-market-report` exist.

Vercel Schedules / Cron invoke the **deployment hostname**
(`*.vercel.app` deployment URL), **not** the production alias
`vex-llm-proxy.vercel.app`.

If **Vercel Authentication (SSO)** is set to `all_except_custom_domains`
(or `all`), those deployment URLs return **302 → vercel.com/sso-api** and
**every cron silently misses** (no function logs). Fix:

1. Project → Settings → Deployment Protection → Vercel Authentication →
   **Preview only** (or Off). Production alias stays public either way.
2. Confirm with:
   `curl -sI -H 'x-vercel-cron: 1' "https://<deployment-host>/api/lark/alert-nudge"`
   → expect **200**, not 302 SSO.
3. Backup: `.github/workflows/lark-cron-backup.yml` hits the **public alias**
   every 15 minutes so pushes still land if SSO is flipped back.
   **Must live on the repo default branch (`main`)** or GitHub will never
   schedule it.

Demo catch-up windows (idempotent via durable sent-day state):

- Oscillation DEMO: after `10:00` CST until `18:00` on campaign day
- Weekly DEMO: after `16:00` CST until `18:00` on campaign day
- Daily morning: after `09:00` CST until end of day (dayKey sent-state)

**cron-tick** (`*/5 * * * *`, listed first in `vercel.json`) is the permanent keep-alive for every Lark push
job on the public alias (`vex-llm-proxy.vercel.app`):
1. Awaits **cron-health** first (cannot be starved by OKX / market).
2. Fans out the other jobs in parallel (per-child timeout).
3. **Watchdog pass** — any path that returned non-200 or still has a stale beat
   is retried (health with `?force=1`; others idempotent without force so cards
   cannot double-push after a late success).
4. Health is also force-retried when `lastSentAt` / delivery silence ≥ **28m**.
5. Tick fails closed unless every path ends HTTP 200.

Each handler also writes its own durable heartbeat on invoke / skip / send, and
sent-state Blob write failures return 502 so the next tick retries.
**cron-health** never stays silent: `open_id` 私聊 first (chat_id fallback);
**dual** `open_id`+`chat_id` on force / 28m silence catch-up; Vercel schedules
at `*/30` and `5,35` so one missed fire cannot mute the slot.

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET/POST | `/api/lark/event` | Webhook (challenge + messages + card actions) |
| GET/POST | `/api/lark/card` | Alias for **Card Request URL** (same handler) |
| GET/POST | `/api/lark/incidents` | List / simulate turns (smoke) |
| GET/POST | `/api/lark/weekly-report` | Weekly digest (cron Fridays 16:00 CST → Yan); `?dry=1` preview |
| GET/POST | `/api/lark/market-report` | Half-hourly Yan DM **disabled**; `?dry=1` / `force` only |
| GET/POST | `/api/lark/daily-market-report` | Daily 09:00 CST 24h digest → group; `?dry=1` preview |
| GET/POST | `/api/lark/token-usage-report` | Daily 18:00 SGT Token usage → Yan DM only; `?dry=1` preview |
| GET/POST | `/api/lark/oscillation-alert` | Oscillation / funding / news alert → **group only** (no Yan DM) |
| GET/POST | `/api/lark/cron-tick` | Every 5 min fan-out of all push jobs on public alias |
| GET/POST | `/api/lark/cron-health` | Via cron-tick every 5m → ≤1 Yan DM per half-hour slot (open_id; claim+slot dedupe); red @raise on miss |

## Weekly report (group + Yan Haixiang)

- **Schedule:** every **Friday 16:00 Asia/Shanghai** (Vercel cron `0 8 * * 5` UTC)
- **Content:** this week’s handled incidents + aggregated recommendations / Skills
- **Delivery:** Feishu **group** (`LARK_WEEKLY_GROUP_CHAT_ID` → `LARK_DAILY_MARKET_CHAT_ID` → default risk group) **+** Yan DM (`LARK_ADMIN_OPEN_ID`)
- **On-demand:** send `weekly` / `周报` in chat
- **Accept optimisations:** tick **✓ 采纳** on the weekly card → durable log (`weekly-opt-accept-log.json`); send `采纳日志` / `accepted opts` to review
- **Preview:** `curl -sS 'https://vex-llm-proxy.vercel.app/api/lark/weekly-report?dry=1' -H "X-Desk-Token: $DESK_GATEWAY_TOKEN"`
- **Force send:** `POST /api/lark/weekly-report` with `{ "force": true }` + desk token / cron header

## Market report (half-hourly DM) — **disabled**

- **Status:** automatic half-hourly push to Yan is **off** (handler returns `skipped: disabled`; removed from Vercel cron + cron-tick)
- Chat `行情` / `market` still works on demand
- **Preview / force:** `GET ?dry=1` · `POST { "force": true }` + desk token (manual only)

## Token usage (Yan Haixiang daily DM)

- **Schedule:** every day **18:00 Asia/Singapore** (Vercel cron `0 10 * * *` UTC)
- **Content:** last-24h + all-time agent token totals + 24h sparkline/chart
- **Metering:** every Lark reply is estimated (~chars/4); vision + desk `/api/chat` also record provider usage when present
- **Delivery:** Feishu DM to Yan only (`LARK_TOKEN_USAGE_CHAT_ID` → `LARK_MARKET_CHAT_ID` → `LARK_ADMIN_OPEN_ID` fallback)
- **Not** on greeting cards — private desk push only
- **Catch-up:** cron-tick after 18:00 SGT if the :00 UTC fire was missed (idempotent dayKey)
- **Preview / force:** `GET ?dry=1` (works with cron header) · `POST { "force": true }` + desk token / cron header

## Daily 24h market morning report (group)

- **Schedule:** every day **including weekends** **09:00 Asia/Shanghai** (Vercel cron `0 1 * * *` UTC; catch-up `5 1 * * *` / `15 1 * * *`)
- **Content:** past-24h Binance XAUUSDT 1H range (OKX backup) + TL;DR / Opportunity / Risk; language follows chat (简体 ≠ 繁體 ≠ en)
- **AI:** after the rule engine scan, `enrichDailyMarketWithAi` calls OpenAI to rewrite TL;DR / Opp / Risk from live source captions (tokens metered into `agent-token-usage.json`). Falls back to the rule draft if the LLM is unavailable.
- **Sources:** favicon **logo buttons** (`multi_url`) after TL;DR / Opp / Risk points — open exchange K-line / news / social UIs (Binance/OKX/Bitget, Kitco, Yahoo, Fed, X). JSON APIs are probe-only and never shown as report links.
- **Catch-up:** cron-tick after 09:00 CST if the :00 UTC fire was missed (idempotent dayKey)
- **Delivery:** Feishu group `LARK_DAILY_MARKET_CHAT_ID` (default `oc_eb8eba24ff99a2c3ea3c9439750d65cd`)
- **Preview:** `curl -sS 'https://vex-llm-proxy.vercel.app/api/lark/daily-market-report?dry=1' -H "X-Desk-Token: $DESK_GATEWAY_TOKEN"`
- **Force send:** `POST /api/lark/daily-market-report` with `{ "force": true }` + desk token / cron header

## Weekly review DEMO (group)

- **Once:** **2026-11-25 16:00** Asia/Shanghai → group `oc_eb8eba24…`（【DEMO】每周复盘）
- **Cron:** `*/15 * * * *` → `/api/lark/weekly-demo`（demo 日 16:00 起至 18:00 补发，已发送则跳过）
- **Preview / force:** `GET ?dry=1` · `POST { "force": true }`
- Regular Friday 16:00 weekly goes to **group + Yan** via `/api/lark/weekly-report`

## Oscillation alert (real vol only)

- **Cron:** every **10 min** (`*/10 * * * *`) → `/api/lark/oscillation-alert` (+ cron-tick ping keep-alive)
- **Fire condition:** **only** real price oscillation — last-6×1H mean range ≥ **1.45×** prior ~24-bar mean (Binance primary, OKX backup). Funding / breaking news are **context on the card**, not standalone triggers.
- **Group push:** **paused by default** (`LARK_OSC_GROUP_PUSH` unset/`0` → `group_push_paused`). Set `LARK_OSC_GROUP_PUSH=1` to resume. Chat 「震荡行情」 stays preview-only.
- **Demo:** **2026-11-25 10:00** Asia/Shanghai once (`LARK_OSC_DEMO_DAY` / `LARK_OSC_DEMO_START`); catch-up until 18:00 CST if the :00 cron is skipped
- **Preview / force:** `GET ?dry=1` · `POST { "force": true, "demo": true }` (force still allowed for intentional desk tests)

## Alert nudge (3-minute silence → minute @Yan loop)

- **Arm:** group alert auto-capture starts a silence timer
- **Gate:** if **no human reply** (alerts don’t count) for **3 minutes**, start nudging
- **Loop:** every ~1 min `@Yan Haixiang` (`LARK_ADMIN_OPEN_ID`) until **知道了**
- **Gap:** ≥45s between pushes (fits Vercel minute cron; avoids skipping the next tick)
- **Count:** increments only on **successful** sends; slot claimed before Lark send (no duplicate 序号)
- **Ack:** stops the loop and reports **alert → 知道了** total latency + push count to Yan
- **Cancel before first nudge:** any human (non-alert) group message clears the arm
- **Cron:** `* * * * *` → `/api/lark/alert-nudge`
- **Chat:** alert’s group chat id (fallback `LARK_ALERT_NUDGE_CHAT_ID` / `LARK_DAILY_MARKET_CHAT_ID`)
- **Switch:** `LARK_ALERT_NUDGE` is off unless set to `1`. While off, no 新告警来啦 nudge is armed, and the cron stops any nudge still running.
- **Delivery:** default **group**; optional private DM demo (`delivery=p2p`)
- **Demo:** `demo=group` / `demo=p2p` are **idempotent** while active (do not reset sendCount)
- **Preview / force / demo:** `GET ?dry=1` · `POST { "force": true }` · `POST { "demo": "group" }` · `POST { "demo": "p2p" }`
- **Local desk scripts:** `npx tsx scripts/demo-nudge-group.ts` · `npx tsx scripts/demo-nudge-p2p.ts`

## Bot behaviour

1. **Greeting** — natural hello on @mention / hi / 你好 (SGT time-of-day).
2. **Market Q&A** — OKX + desk links.
3. **Off-topic / safety** — gentle reject; no PII, cursing, or political topics.
4. **Investigate** — alerts/text/image/table; adaptive steps; emoji + bold bullets; AIPO evidence grades (Confirmed / Suspected / Unknown + [OBS]/[DESIGN]/…).
   - **Paste alert:** gather gate first（还有其他告警吗？）→ **开始分析** → **排查总览** then **第 1 步**. Explicit「排查 / investigate」mid-case closes the old case and re-enters gather (never resumes at step 7/13).
   - Step buttons: row1 补充信息 / 跳过 / 升级 / 结束排查 (neutral); row2 **已完成** (danger). 结束排查 sync-posts **生成报告** / **不生成报告** (zh toast).
5. **RAG + Skills** — desk + quote-ops V Exchange perpetual (`v-exchange-perp`; CFD excluded).
6. **Dashboard** — `review` / `dashboard` → KPI card + https://vex-llm-proxy.vercel.app/#/reports
7. **Wiki / Docs (AIPO)** — read-only Lark Wiki search + Docx excerpt when scopes allow; otherwise show setup steps / @Yan.

Commands: `help` · `market` · `investigate` · `review` · `dashboard` · `wiki` · `knowledge` / `kb` · `weekly` / `周报` · `done` / `archive` · `提交技能` / `提交知识库` / `submit skill` (propose → Haixiang approval)

**Yan Haixiang private console (DM):** `控制台` / `console` — entitled commands + live morning/osc sources · Cron health · Token usage · Skills/KB queue & log. Also: `Cron健康` · `Token用量` · `待审批` · `审批日志` · `清空复盘` / `clear review`

### Skills / KB change proposals
- Anyone may propose via Lark (`提交技能` / `提交知识库`) or web Skills/Knowledge **Propose change**.
- Only **Yan Haixiang** can approve/reject; reject asks for a typed reason; approve applies durable overlays and DMs the submitter a node link.
- API: `POST /api/lark/memory-submit` (desk token when set). · `清空复盘` / `clear review` (**Yan Haixiang only** — wipes 复盘 history after confirm)

### Wiki / Docs setup (bot = tenant_access_token)

`wiki/v2/nodes/search` is **user_access_token only** (error 99991663 with app token). Production path:

1. App scopes (publish after enabling): `search:docs:read`, Wiki read, Docx/Docs read.
2. Grant **resource** access: add a group that includes this bot as Wiki space **read** member, or add the app as a doc collaborator (“添加文档应用”).
3. Optional env: `LARK_WIKI_SPACE_IDS` (comma-separated) to pin search spaces.
4. APIs used: `GET /wiki/v2/spaces`, `POST /search/v2/doc_wiki/search`, `GET /wiki/v2/spaces/get_node`, `GET /docx/v1/documents/:id/raw_content`.

## AIPO Lark API UAT (OWNLAB「Lark API 接入需求」)

| Acceptance | Prod status |
|------------|-------------|
| Read authorized Wiki / Docs | Implemented via tenant-capable search/v2 + wiki get_node; needs scopes + Wiki membership |
| Read authorized group messages | Live events + best-effort history on group investigate |
| DM / @Bot bidirectional chat | Done |
| Active push to user/group | Done (alerts + Fri 16:00 CST weekly DM) |
| Interactive cards + callback | Done |
| Unauthorized data/groups blocked | Done (access gate → @Yan; min scopes) |
| Auditable ops / credential hygiene | Inbound + investigate/wiki audit log; secrets on Vercel only |

Source: OWNLAB notebook «Lark api 调用需求文档» (RC AI Agent × Lark Integration). Later polish (daypart, weekly, FAQ, greeting footer) is preserved.

## Smoke without Lark credentials

```bash
curl -sS -X POST https://vex-llm-proxy.vercel.app/api/lark/incidents \
  -H 'Content-Type: application/json' \
  -d '{"text":"investigate IDX-01 excluded, Mark 48bps"}'
```

(May return `Unauthorized` if `DESK_GATEWAY_TOKEN` is set on the host.)

## Security

- Never paste App Secret into chat or git.
- Preferred Actions always need human approval — the bot never claims production execution.
