# Resolve the pnpm workspace root from the current directory, the script
# directory, or git. Safe to source. Prints nothing; sets ROOT.
# Walks up to pnpm-workspace.yaml so a Cloudflare build whose root directory
# is blank (repo root) or apps/web both land in the same place.

cf_find_workspace_root() {
  local start="$1"
  local dir
  if [[ ! -d "$start" ]]; then
    return 1
  fi
  dir=$(cd "$start" && pwd)
  while [[ "$dir" != "/" ]]; do
    if [[ -f "$dir/pnpm-workspace.yaml" && -f "$dir/package.json" ]]; then
      printf '%s\n' "$dir"
      return 0
    fi
    dir=$(dirname "$dir")
  done
  return 1
}

if ! ROOT=$(cf_find_workspace_root "$PWD"); then
  _cf_script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
  if ! ROOT=$(cf_find_workspace_root "$_cf_script_dir"); then
    if _cf_git_root=$(git rev-parse --show-toplevel 2>/dev/null) && [[ -f "$_cf_git_root/pnpm-workspace.yaml" ]]; then
      ROOT=$_cf_git_root
    else
      echo "Could not find the Dastika workspace root (pnpm-workspace.yaml)." >&2
      exit 1
    fi
  fi
fi

unset _cf_script_dir _cf_git_root

# Wrangler deletes dashboard plain-text variables on deploy when the config
# vars map is empty. Secrets are left alone. Keep the dashboard values.
cf_keep_dashboard_vars() {
  python3 - "$1" << 'PY'
import json, sys
path = sys.argv[1]
with open(path) as handle:
    data = json.load(handle)
data["keep_vars"] = True
with open(path, "w") as handle:
    json.dump(data, handle)
PY
}
