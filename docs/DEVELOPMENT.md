# Claude Orbit — Development Guide

## Project Setup

```bash
git clone https://github.com/CuriousDevs-AI/claude-skills.git
cd claude-skills
npm install
```

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (web mode) |
| `npm run build` | Build all packages and the app |
| `npm run test` | Run test suite |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run clean` | Remove all build artifacts |

## Project Structure

### `apps/claude-orbit/`

The main application:
- `electron/` — Electron main process (TypeScript, compiled to CJS)
- `src/` — React renderer application
  - `components/` — UI components organized by feature
  - `pages/` — Route-level page components
  - `stores/` — Zustand state stores
  - `styles/` — Global CSS and Tailwind
  - `types/` — TypeScript declarations
- `tests/` — Test suites

### `packages/`

Shared libraries consumed by the app:
- `shared/` — Type definitions, constants, IPC channels
- `event-adapter/` — Claude Code stream-json parser and event normalizer
- `design-system/` — Theme tokens and mode presets

## Adding a New Theme

1. Add tokens to `packages/design-system/src/themes.ts`
2. Add option in `SettingsDrawer.tsx` appearance section
3. Theme is automatically available via the settings gear icon

## Adding a New Page

1. Create component in `src/pages/YourPage.tsx`
2. Add nav entry in `src/components/layout/Sidebar.tsx`
3. Add to page map in `src/components/layout/MainWorkspace.tsx`

## Testing

Tests use Vitest with jsdom environment:

```bash
# Run all tests
npm run test

# Watch mode
cd apps/claude-orbit && npm run test:watch
```
