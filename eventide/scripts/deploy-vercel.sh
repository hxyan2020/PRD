#!/usr/bin/env bash
# Permanent production deploy for Eventide (same pattern as lp-scanner / simulum).
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  if ! npx --yes vercel whoami >/dev/null 2>&1; then
    echo "Not logged in. Run: npx vercel login"
    echo "Or set VERCEL_TOKEN from https://vercel.com/account/tokens"
    exit 1
  fi
  TOKEN_ARGS=()
else
  TOKEN_ARGS=(--token "$VERCEL_TOKEN")
fi

npx --yes vercel deploy --prod --yes --project eventide --create-if-missing "${TOKEN_ARGS[@]}"
