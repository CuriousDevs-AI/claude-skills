#!/usr/bin/env bash
set -euo pipefail

echo "╔══════════════════════════════════════╗"
echo "║      Claude Orbit — Installer        ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "ERROR: Node.js is required but not installed."
  echo "Install Node.js 20+ from https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
  echo "ERROR: Node.js 20+ required. Found: $(node -v)"
  exit 1
fi
echo "✓ Node.js $(node -v)"

# Check npm
if ! command -v npm &> /dev/null; then
  echo "ERROR: npm is required but not installed."
  exit 1
fi
echo "✓ npm $(npm -v)"

# Check Claude Code
if command -v claude &> /dev/null; then
  echo "✓ Claude Code $(claude --version 2>/dev/null || echo 'detected')"
else
  echo "⚠ Claude Code CLI not found in PATH."
  echo "  Orbit will work but cannot connect to Claude Code."
  echo "  Install: https://docs.anthropic.com/en/docs/claude-code"
fi

echo ""
echo "Installing dependencies..."
cd "$(dirname "$0")/.."
npm install

echo ""
echo "Building..."
npm run build

echo ""
echo "╔══════════════════════════════════════╗"
echo "║        Installation Complete         ║"
echo "╚══════════════════════════════════════╝"
echo ""
echo "To start in development mode:"
echo "  npm run dev"
echo ""
echo "To start Electron desktop app:"
echo "  cd apps/claude-orbit && npm run dev:electron"
echo ""
