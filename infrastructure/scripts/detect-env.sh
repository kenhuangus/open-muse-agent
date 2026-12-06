#!/usr/bin/env bash
# Open-Muse — local environment probe
set -u

fail=0
root="$(cd "$(dirname "$0")/../.." && pwd)"

check_cmd() {
  if command -v "$1" >/dev/null 2>&1; then
  local ver
  ver="$("$1" --version 2>&1 | head -n 1)"
  printf '[ok] %s : %s\n' "$1" "$ver"
    return 0
  fi
  printf '[fail] %s not found on PATH\n' "$1"
  fail=1
  return 1
}

echo "Open-Muse environment check"
echo ""

check_cmd node || true
check_cmd pnpm || true
check_cmd docker || true
check_cmd curl || true

llm_base="${LLM_BASE_URL:-}"
if [ -z "$llm_base" ] && [ -f "$root/.env" ]; then
  llm_base="$(grep -E '^\s*LLM_BASE_URL\s*=' "$root/.env" | tail -n 1 | cut -d= -f2- | tr -d '\r' | xargs)"
fi
llm_base="${llm_base:-http://127.0.0.1:8080/v1}"
models_url="${llm_base%/}/models"

echo ""
echo "Probing LLM models at $models_url"
if curl -fsS -m 8 "$models_url" >/dev/null; then
  echo "[ok] LLM /v1/models reachable"
else
  echo "[warn] LLM probe failed — start local inference or set LLM_BASE_URL"
fi

echo ""
if [ "$fail" -ne 0 ]; then
  echo "Environment check: FAILED (install missing tools)"
  exit 1
fi
echo "Environment check: PASSED (core CLI tools present)"