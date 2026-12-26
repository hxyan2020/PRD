# EKS deploy export for company GitLab

Download (pick one):

- **[price-alarm-monitoring-eks.zip](./price-alarm-monitoring-eks.zip)**
- **[price-alarm-monitoring-eks.tar.gz](./price-alarm-monitoring-eks.tar.gz)** (if zip download fails)

This zip is the **Hytech EKS-ready** tip (not the older Vercel-only zip):

- Node 22 long-running server + `Dockerfile`
- Quote API poll-all servers
- SGT hour-on-the-hour peer mid compare + Lark
- Lark chat IDs from env only (no hardcoded `oc_*`)
- `docs/eks-migration-dev-response.md` — Changed / Not changed reply for Ming Loon (next to `eks-migration-dev-changes.md`)

See `BUILT_AT.txt` inside the zip for commit SHA.

---

## A) First time — empty GitLab project

1. Unzip on your work laptop (e.g. Desktop).
2. Open **Git Bash** in the unzipped `price-alarm-monitoring` folder.
3. Paste:

```bash
cd "/c/Users/USER/OneDrive - HYC/Desktop/price-alarm-monitoring"
# ↑ edit USER / path if your unzip folder differs

git init -b main
git config --local user.name "Haixiang Yan"
git config --local user.email "haixiang.yan@hytechc.com"
git add .
git commit -m "Deploy price-alarm-monitoring EKS tip"
git remote add origin https://gitlab.risk-vantagefx.com/hxyan.2026/price-alarm-monitoring.git
git push -u origin main
```

GitLab prompt: **Username** = your GitLab user · **Password** = personal access token with `write_repository` (e.g. `price-alarm-push`).

---

## B) Update — you already have the folder + `.git`

1. Unzip the new zip somewhere temporary.
2. Copy **all files except** `.git` into your existing company folder (overwrite).
3. In Git Bash inside the **existing** folder, paste:

```bash
cd "/c/Users/USER/OneDrive - HYC/Desktop/price-alarm-monitoring"
# ↑ your real company folder that already has .git

git remote -v
# expect: gitlab.risk-vantagefx.com/.../price-alarm-monitoring.git

git add -A
git status
git commit -m "EKS tip: Node server, poll-all Quote API, SGT hourly peer Lark, env chat IDs"
git push
```

---

## After push (ops / EKS)

Push updates GitLab only. Image/K8s deploy is separate. Ops needs at least:

| Env | Notes |
| --- | --- |
| `STATE_S3_BUCKET` | S3 state (replaces Vercel Blob) |
| `PUBLIC_BASE_URL` / `INTERNAL_BASE_URL` | Public + in-cluster URLs |
| `LARK_APP_ID` / `LARK_APP_SECRET` | Required in prod |
| `LARK_VERIFICATION_TOKEN` | Must; Encrypt Key stay OFF |
| `CRON_SECRET` / `DESK_GATEWAY_TOKEN` | Cron + desk auth |
| `PRICE_ALARM_ALLOW_PRIVATE_URL=1` | If Quote API is private/LAN |
| `LARK_*_CHAT_ID` | Alert / market / daily / weekly / nudge targets |

Build image from repo root of this app:

```bash
docker build -t price-alarm-monitoring .
```
