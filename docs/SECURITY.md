# Claude Orbit — Security

## Principles

1. **Never bypass Claude Code permissions**: Orbit does not auto-approve any permission prompts.
2. **No credential storage**: Orbit does not collect, store, or transmit any authentication credentials.
3. **Context isolation**: Electron runs with `contextIsolation: true` and `nodeIntegration: false`.
4. **IPC validation**: All IPC channels are explicitly allowlisted in the preload script.
5. **Secret redaction**: API keys, tokens, and credentials are automatically redacted in the UI.
6. **Local-only by default**: All event data stays on the local machine.
7. **No external network calls**: Orbit makes no outbound network requests of its own.

## Electron Security Configuration

```typescript
webPreferences: {
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: false, // Required for preload script
}
```

## IPC Channel Allowlist

Only explicitly named channels are exposed to the renderer:
- `terminal:*` — Terminal I/O
- `claude:detect` — Claude CLI detection
- `app:info` — Application metadata
- `settings:*` — Settings management
- `session:*` — Session listing
- `window:*` — Window controls

## Secret Redaction

The `SecretRedactor` class filters the following patterns:
- API key assignments (`api_key = ...`, `token: ...`)
- Bearer tokens
- GitHub personal access tokens (`ghp_*`, `gho_*`)
- Private key blocks
- Known token prefixes (`sk-`, `pk_`, `tfk_`, etc.)

## Configuration Safety

Orbit never writes to:
- `~/.claude/settings.json`
- `CLAUDE.md` files
- Claude Code hooks
- MCP server configuration
- Claude Code skills (except its own skill file in this repo)
