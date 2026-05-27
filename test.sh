#!/usr/bin/env bash
set -uo pipefail

GREEN='\033[0;32m'; RED='\033[0;31m'; YELLOW='\033[1;33m'; RESET='\033[0m'

PASS=0; FAIL=0

run_suite() {
  local name="$1"; local cmd="$2"
  echo ""
  echo "── $name ──"
  if eval "$cmd"; then
    echo -e "${GREEN}✓ $name passed${RESET}"
    ((PASS++))
  else
    echo -e "${RED}✗ $name failed${RESET}"
    ((FAIL++))
  fi
}

echo "NutriTrack — full test suite"
echo "=============================="

run_suite "Unit + Integration (Vitest)" "npx vitest run"

run_suite "E2E — unauthenticated (Playwright)" \
  "npx playwright test --project=unauthenticated"

if [[ -n "${E2E_EMAIL:-}" && -n "${E2E_PASSWORD:-}" ]]; then
  run_suite "E2E — authenticated (Playwright)" \
    "npx playwright test --project=auth-setup --project=authenticated"
else
  echo ""
  echo -e "${YELLOW}⚠ E2E_EMAIL / E2E_PASSWORD not set — skipping authenticated E2E tests${RESET}"
  echo "  Set them in .env.local or export before running to include authenticated flows."
fi

echo ""
echo "=============================="
echo -e "Results: ${GREEN}$PASS passed${RESET}, ${RED}$FAIL failed${RESET}"

[[ $FAIL -eq 0 ]]
