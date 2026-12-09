# Claude Orbit — Architecture

## Overview

Claude Orbit is a multi-agent command center built as an Electron desktop application with a React frontend. It wraps the native Claude Code CLI, providing real-time monitoring and inspection without modifying Claude Code's behavior.

## Monorepo Structure

```
claude-skills/
├── apps/claude-orbit/     # Main Electron + React application
│   ├── electron/          # Electron main process (Node.js)
│   ├── src/               # React renderer (Vite + TypeScript)
│   └── tests/             # Vitest test suites
├── packages/
│   ├── shared/            # Shared types and constants
│   ├── event-adapter/     # Claude Code stream-json parser
│   └── design-system/     # Theme tokens and mode presets
├── skills/claude-orbit/   # Claude Code skill integration
├── scripts/               # Install/uninstall scripts
└── docs/                  # Documentation
```

## Integration Mechanism

Orbit integrates with Claude Code through its officially supported `--output-format stream-json` interface. In Electron mode, a PTY (pseudo-terminal) hosts the Claude Code process, capturing both interactive terminal output and structured JSON events.

```
User ←→ xterm.js ←→ Electron IPC ←→ PTY ←→ Claude Code CLI
                                      ↓
                              StreamJsonParser
                                      ↓
                              EventNormalizer
                                      ↓
                              React State (Zustand)
                                      ↓
                              UI Components
```

## Key Design Decisions

1. **No LLM proxying**: Orbit never makes its own API calls to Claude. All AI interaction goes through the native CLI.

2. **Context isolation**: Electron's contextIsolation and strict IPC validation prevent renderer-to-shell escalation.

3. **Event-driven**: UI updates are driven by real events from Claude Code, never manufactured or simulated.

4. **Secret redaction**: The SecretRedactor filters API keys, tokens, and credentials before displaying in the UI.

5. **Zero-config integration**: Orbit observes Claude Code without requiring changes to its configuration. No hooks are added by default.

## State Management

Application state is managed with Zustand stores:
- `app-store`: Navigation, agents, events, sessions, tool executions
- `settings-store`: Persisted UI preferences with localStorage

## Theme System

Design tokens are defined as CSS custom properties (`--co-*`) and applied programmatically via the theme engine. Four base themes and six mode presets provide visual customization without affecting functionality.
