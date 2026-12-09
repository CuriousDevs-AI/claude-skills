# Claude Orbit — Installation Guide

## Prerequisites

- **Node.js** 20.0.0 or later
- **npm** 9.0.0 or later
- **Claude Code CLI** (recommended, not strictly required)

## Quick Start

```bash
# Clone and install
git clone https://github.com/CuriousDevs-AI/claude-skills.git
cd claude-skills
./scripts/install.sh
```

Or manually:

```bash
npm install
npm run dev
```

## Development Mode (Web)

```bash
npm run dev
```

Opens at http://localhost:5173. This mode provides the full UI but uses a simplified terminal (no PTY).

## Electron Desktop Mode

```bash
cd apps/claude-orbit
npm run dev:electron
```

This provides full PTY terminal support, native window controls, and system integration.

## Production Build

```bash
npm run build
```

### macOS App Package

```bash
cd apps/claude-orbit
npm run package:mac
```

Output: `apps/claude-orbit/out/`

## Uninstall

```bash
./scripts/uninstall.sh
```

This removes build artifacts and node_modules. No system configuration is modified.

## Claude Code Verification

Verify Claude Code is accessible:

```bash
which claude
claude --version
```

If Claude Code is not in your PATH, Orbit will show a "Not Connected" status but remain functional for exploring the interface.
