#!/usr/bin/env bash
# Xmemos — Official Website
# Copyright (C) 2026 Xmemos Contributors
# SPDX-License-Identifier: AGPL-3.0-or-later
#
# Single Source of Truth AGPL-3.0-or-later SPDX license header auditor & injector.
# Wraps google/addlicense@v1.2.0 (for TS/JS/CSS/SH/YML/TOML) + scripts/license-markup.mjs
# (for .astro and .svelte files) while intelligently excluding non-source artifacts.
#
# Usage:
#   bash scripts/ci/check-license.sh --check
#   bash scripts/ci/check-license.sh --add

set -euo pipefail

MODE="${1:---check}"
if [[ "$MODE" != "--check" && "$MODE" != "--add" ]]; then
  echo "Usage: $0 <--check | --add>" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"
cd "$ROOT_DIR"

resolve_addlicense() {
  if command -v addlicense >/dev/null 2>&1; then
    command -v addlicense
    return 0
  fi
  if command -v go >/dev/null 2>&1; then
    local gopath_bin
    gopath_bin="$(go env GOPATH)/bin/addlicense"
    if [[ -x "$gopath_bin" ]]; then
      printf '%s\n' "$gopath_bin"
      return 0
    fi
  fi
  return 1
}

ADDLICENSE_BIN="$(resolve_addlicense || true)"
if [[ -z "$ADDLICENSE_BIN" ]]; then
  echo "ERROR: 'addlicense' not found in PATH or GOPATH/bin." >&2
  echo "Install with: go install github.com/google/addlicense@v1.2.0" >&2
  exit 1
fi

ADDLICENSE_ARGS=(
  -f license-header.txt
  -ignore "**/node_modules/**"
  -ignore "**/dist/**"
  -ignore "**/.astro/**"
  -ignore "**/.vercel/**"
  -ignore "**/.netlify/**"
  -ignore "**/.git/**"
  -ignore "**/coverage/**"
  -ignore "**/*.astro"
  -ignore "**/*.svelte"
  -ignore "**/*.json"
  -ignore "**/*.md"
  -ignore "**/*.txt"
  -ignore "**/*.lock"
  -ignore "**/pnpm-lock.yaml"
  -ignore "**/*.webp"
  -ignore "**/*.png"
  -ignore "**/*.jpg"
  -ignore "**/*.jpeg"
  -ignore "**/*.svg"
  -ignore "**/*.ico"
  -ignore "**/*.woff2"
  -ignore "**/LICENSE"
  -ignore "**/.node-version"
  -ignore "**/.cursorrules"
  -ignore "**/.gitignore"
)

if [[ "$MODE" == "--check" ]]; then
  ADDLICENSE_ARGS+=(-check)
fi

echo "[license] Running google/addlicense (${MODE})..."
"$ADDLICENSE_BIN" "${ADDLICENSE_ARGS[@]}" .

echo "[license] Running scripts/license-markup.mjs (${MODE})..."
node scripts/license-markup.mjs "$MODE"

echo "[license] All SPDX AGPL-3.0-or-later header checks passed."
