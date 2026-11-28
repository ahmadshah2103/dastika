#!/usr/bin/env bash
# Create or update the branch Preview. Extra args are passed to wrangler.
# Always uses the repo-root wrangler.jsonc, whose assets directory is apps/web/dist.
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/cf-root.sh"

if [[ ! -f "$ROOT/apps/web/dist/server/wrangler.json" ]]; then
  echo "Missing apps/web/dist/server/wrangler.json. Run pnpm cf:build first." >&2
  exit 1
fi
cd "$ROOT/apps/web/dist/server"
if [[ "${1:-}" == "--" ]]; then
  shift
fi
cf_keep_dashboard_vars "$ROOT/apps/web/dist/server/wrangler.json"
pnpm --dir "$ROOT/apps/web" exec wrangler preview --config "$ROOT/apps/web/dist/server/wrangler.json" "$@"
