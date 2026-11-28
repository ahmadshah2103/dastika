#!/usr/bin/env bash
# Deploy the site Worker. Extra args are passed to wrangler (for example --dry-run).
# Always uses the repo-root wrangler.jsonc, whose assets directory is apps/web/dist.
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/cf-root.sh"

cd "$ROOT"
if [[ "${1:-}" == "--" ]]; then
  shift
fi
pnpm --filter @dastika/web exec wrangler deploy --config "$ROOT/wrangler.jsonc" "$@"
