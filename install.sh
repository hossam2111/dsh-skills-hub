#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$REPO_DIR"

TARGET="${1:-all}"
IMPORT_BUNDLE="${2:-}"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js (>= 24) is required." >&2
  exit 1
fi

echo "[1/4] Building VS Code / Antigravity IDE / Cursor .vsix package..."
node "$REPO_DIR/scripts/build-vsix.mjs"
VSIX_PATH="$REPO_DIR/dist/skills-hub-latest.vsix"

if [[ "$TARGET" == "all" || "$TARGET" == "zadloop" ]]; then
  if command -v dsh >/dev/null 2>&1; then
    echo "[2/4] Linking plugin into ZadLoop web profile..."
    dsh plugin --profile web add "$REPO_DIR"
  else
    echo "[2/4] dsh CLI not found — skipping ZadLoop step."
  fi
fi

if [[ "$TARGET" == "all" || "$TARGET" == "vscode" ]]; then
  if command -v code >/dev/null 2>&1; then
    echo "[3a] Installing extension into VS Code..."
    code --install-extension "$VSIX_PATH" --force
  else
    echo "[3a] VS Code CLI (code) not found. Install manually:"
    echo "       code --install-extension \"$VSIX_PATH\" --force"
  fi
fi

if [[ "$TARGET" == "all" || "$TARGET" == "antigravity" ]]; then
  if command -v antigravity-ide >/dev/null 2>&1; then
    echo "[3b] Installing extension into Antigravity IDE..."
    antigravity-ide --install-extension "$VSIX_PATH" --force
  fi
fi

if [[ "$TARGET" == "all" || "$TARGET" == "cursor" ]]; then
  if command -v cursor >/dev/null 2>&1; then
    echo "[3c] Installing extension into Cursor..."
    cursor --install-extension "$VSIX_PATH" --force
  fi
fi

if [[ "$TARGET" == "cli" ]]; then
  npm link
fi

if [[ -n "$IMPORT_BUNDLE" ]]; then
  echo "[4/4] Importing bundle $IMPORT_BUNDLE..."
  node "$REPO_DIR/bin/skills-hub.mjs" import "$IMPORT_BUNDLE"
fi

echo ""
echo "Done. Standalone UI command:"
echo "  node \"$REPO_DIR/bin/skills-hub.mjs\" ui"
echo "Build shareable kit (.zip):"
echo "  node \"$REPO_DIR/scripts/build-share-kit.mjs\""
