---
name: claude-orbit
description: Claude Orbit — Multi-Agent Command Center for Claude Code. Helps install, launch, configure, diagnose, and manage the Orbit desktop application.
---

# Claude Orbit

Claude Orbit is a desktop application that provides a professional multi-agent command center for Claude Code. It wraps the native Claude Code CLI in an Electron-based interface with real-time agent monitoring, live execution logs, tool inspection, and a configurable dark-themed UI.

## What Orbit Does

- Embeds the real Claude Code CLI in an interactive terminal (xterm.js + PTY)
- Monitors multiple agents working simultaneously via Claude Code's stream-json output
- Displays live execution logs with filtering, search, and pause/resume
- Inspects tool inputs and outputs with automatic secret redaction
- Tracks file changes, git operations, and test results
- Provides 6 interface modes (Standard, Orbit Dark, High Contrast, Compact, Hacker, Minimal)
- All settings accessible through a single gear icon — no sidebar clutter

## What Orbit Does NOT Do

- It does not replace Claude Code's execution engine
- It does not make additional LLM requests
- It does not auto-approve permissions
- It does not modify Claude Code's configuration files
- It does not intercept or alter Claude Code's behavior

## Installation

```bash
cd claude-skills
npm install
npm run dev
```

For Electron desktop mode:
```bash
cd apps/claude-orbit
npm run dev:electron
```

## Launch

Web development mode:
```bash
npm run dev
```

The app opens at http://localhost:5173

## Configuration

Orbit stores its settings separately from Claude Code in localStorage (web mode) or the app's data directory (Electron mode). It never writes to:
- ~/.claude/settings.json
- CLAUDE.md files
- Existing hooks or skills

## Troubleshooting

**Claude Code not detected**: Ensure `claude` is in your PATH. Run `which claude` to verify.

**Events not appearing**: Events are captured from Claude Code's stream-json output format. In web preview mode, some features require Electron for full PTY support.

**Terminal not interactive**: Full terminal interactivity requires Electron mode with node-pty. The web preview provides a simplified terminal.

## Uninstall

```bash
cd claude-skills
npm run clean
```

This removes all build artifacts. No system-level changes are made by Orbit.
