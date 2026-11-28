#!/usr/bin/env bash
# Install the workspace and build apps/web. Works from the repo root or apps/web.
set -euo pipefail

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/cf-root.sh"

cd "$ROOT"
pnpm install --frozen-lockfile
pnpm --filter @dastika/web build
