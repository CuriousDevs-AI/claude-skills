#!/usr/bin/env bash
set -euo pipefail

echo "╔══════════════════════════════════════╗"
echo "║      Claude Orbit — Uninstall        ║"
echo "╚══════════════════════════════════════╝"
echo ""

cd "$(dirname "$0")/.."

echo "Removing build artifacts..."
rm -rf apps/claude-orbit/dist
rm -rf apps/claude-orbit/out
rm -rf packages/*/dist

echo "Removing node_modules..."
rm -rf node_modules
rm -rf apps/claude-orbit/node_modules
rm -rf packages/shared/node_modules
rm -rf packages/event-adapter/node_modules
rm -rf packages/design-system/node_modules

echo ""
echo "✓ Uninstall complete."
echo ""
echo "Note: No system-level files were modified."
echo "Claude Code configuration remains untouched."
echo ""
