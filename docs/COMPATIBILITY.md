# Claude Orbit — Compatibility

## Claude Code Integration

Orbit uses Claude Code's `--output-format stream-json` for event capture. This requires:
- Claude Code CLI v2.0.0 or later
- The `--print` flag (non-interactive mode) for stream-json output
- The `--include-hook-events` flag for hook lifecycle events

### Supported Event Types

| Event | Source | Status |
|-------|--------|--------|
| Session start | stream-json `system.init` | Supported |
| User prompt | stream-json `human` | Supported |
| Assistant response | stream-json `assistant.text` | Supported |
| Tool start | stream-json `assistant.tool_use` | Supported |
| Tool result | stream-json `tool_result` | Supported |
| Agent start | stream-json `agent.start` | Supported |
| Agent complete | stream-json `agent.complete` | Supported |
| Error | stream-json `error` | Supported |
| Permission request | PTY output observation | Partial |
| File changes | Tool output parsing | Partial |

### Limitations

- Interactive mode (without `--print`) does not emit stream-json. The PTY captures raw terminal output which is displayed in the terminal view.
- Some event types may not be available in all Claude Code versions.
- Subagent relationships depend on Claude Code reporting parent-child IDs in its events.

## Platform Support

| Platform | Web Mode | Electron Mode |
|----------|----------|---------------|
| macOS | Full | Full |
| Linux | Full | Full |
| Windows | Full | Partial (PTY varies) |

## Browser Support (Web Mode)

- Chrome 100+
- Firefox 100+
- Safari 16+
- Edge 100+
