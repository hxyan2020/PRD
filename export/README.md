# Vercel app export for GitLab

Download: **[price-alarm-monitoring-vercel.zip](./price-alarm-monitoring-vercel.zip)**  
(same code as production `quote-ai-troubleshooting-bot` / folder `xauusd-source-monitor`)

## Push to GitLab (empty project)

1. Unzip the zip on your laptop.
2. In Git Bash inside the unzipped folder:

```bash
git init -b main
git config --local user.name "Haixiang Yan"
git config --local user.email "haixiang.yan@hytechc.com"
git add .
git commit -m "Deploy quote AI / price alarm from Vercel"
git remote add origin https://gitlab.risk-vantagefx.com/hxyan.2026/price-alarm-monitoring.git
git push -u origin main
```

Username = GitLab user · Password = personal access token (`write_repository`).
