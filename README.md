# Claude Orbit

**Multi-Agent Command Center for Claude Code**

Claude Orbit is a professional desktop application that transforms Claude Code into an AI engineering workstation. Monitor multiple agents, inspect tool executions, stream live logs, and manage sessions — all through a sleek, configurable interface.

## Features

- **Real Claude Code CLI** — Embeds the native Claude Code process in an interactive terminal
- **Multi-Agent Monitoring** — Track multiple agents with real-time status, tool activity, and execution timelines
- **Live Log Stream** — Filterable, searchable, pausable event log with virtualized rendering
- **Tool Inspection** — View tool inputs and outputs with automatic secret redaction
- **File Change Tracking** — Monitor created, modified, and deleted files in real time
- **Git Integration** — View branch status and commit activity from Claude Code operations
- **Session Management** — Launch and manage multiple Claude Code sessions
- **6 Interface Modes** — Standard, Orbit Dark, High Contrast, Compact, Hacker, Minimal
- **4 Color Themes** — Orbit Dark, Light, High Contrast, Hacker — all with configurable accent colors
- **Settings via Gear Icon** — All preferences in one clean drawer, no sidebar clutter
- **Zero Border Radius** — Sharp, professional square-cornered design
- **Privacy First** — Secret redaction, local-only storage, no external network calls

## Quick Start

```bash
git clone https://github.com/CuriousDevs-AI/claude-skills.git
cd claude-skills
npm install
npm run dev
```

Opens at `http://localhost:5173`

## Electron Desktop Mode

```bash
cd apps/claude-orbit
npm run dev:electron
```

## Architecture

```
apps/claude-orbit/      Electron + React application
  electron/             Main process (IPC, PTY, window management)
  src/                  React renderer (Vite + TypeScript + Tailwind)
  tests/                Vitest test suites

packages/
  shared/               Types, constants, IPC channel definitions
  event-adapter/        Claude Code stream-json parser + normalizer
  design-system/        Theme tokens + mode presets

skills/claude-orbit/    Claude Code skill for Orbit management
scripts/                Install and uninstall scripts
docs/                   Architecture, security, compatibility docs
```

## Integration

Orbit connects to Claude Code through its supported interfaces:
- **PTY Terminal** — Interactive CLI via xterm.js and node-pty
- **Stream JSON** — Real-time structured events via `--output-format stream-json`
- **Hook Events** — Lifecycle events via `--include-hook-events`

Orbit never modifies Claude Code's configuration, permissions, or behavior.

## Testing

```bash
npm run test
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Installation](docs/INSTALLATION.md)
- [Development](docs/DEVELOPMENT.md)
- [Security](docs/SECURITY.md)
- [Compatibility](docs/COMPATIBILITY.md)

## Tech Stack

- React 19 + TypeScript + Vite
- Electron 35
- Tailwind CSS 4
- xterm.js 5
- Zustand 5
- Lucide Icons
- Vitest

## License

MIT — CuriousDevs AI
