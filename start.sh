#!/usr/bin/env bash
#
# start.sh — Cross-platform build & run script (Linux / macOS)
# One command to install, build, and start the GitHub Contribution Dashboard.
#
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

echo "=== GitHub Contribution Dashboard ==="
echo ""

# 1. Install dependencies
echo "[1/3] Installing dependencies..."
(cd server && npm install --silent)
(cd client && npm install --silent)
echo "  ✓ Dependencies installed"
echo ""

# 2. Build the frontend
echo "[2/3] Building frontend (vite)..."
(cd client && npm run build)
echo "  ✓ Frontend built"
echo ""

# 3. Start the Express server (serves built frontend + API)
echo "[3/3] Starting server on http://localhost:4000"
echo ""
cd server && npx tsx index.ts
