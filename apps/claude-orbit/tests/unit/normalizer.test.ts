import { describe, it, expect } from 'vitest';
import { EventNormalizer } from '@claude-orbit/event-adapter';

describe('EventNormalizer', () => {
  const normalizer = new EventNormalizer();

  it('maps system init to session_start', () => {
    const event = normalizer.normalize({ type: 'system', subtype: 'init' });
    expect(event.type).toBe('session_start');
    expect(event.level).toBe('debug');
  });

  it('maps assistant text to assistant_response', () => {
    const event = normalizer.normalize({
      type: 'assistant',
      subtype: 'text',
      message: { content: 'Hello world' },
    });
    expect(event.type).toBe('assistant_response');
    expect(event.message).toBe('Hello world');
  });

  it('maps tool_use to tool_start', () => {
    const event = normalizer.normalize({
      type: 'assistant',
      subtype: 'tool_use',
      tool_name: 'Bash',
    });
    expect(event.type).toBe('tool_start');
    expect(event.toolName).toBe('Bash');
  });

  it('maps error type to execution_error', () => {
    const event = normalizer.normalize({
      type: 'error',
      error: 'Something failed',
    });
    expect(event.type).toBe('execution_error');
    expect(event.level).toBe('error');
    expect(event.message).toBe('Something failed');
  });

  it('assigns unique IDs', () => {
    const a = normalizer.normalize({ type: 'system' });
    const b = normalizer.normalize({ type: 'system' });
    expect(a.id).not.toBe(b.id);
  });

  it('handles unknown types gracefully', () => {
    const event = normalizer.normalize({ type: 'some_new_thing' });
    expect(event.type).toBe('unknown');
    expect(event.level).toBe('info');
  });

  it('extracts message from array content', () => {
    const event = normalizer.normalize({
      type: 'assistant',
      subtype: 'text',
      message: {
        content: [{ type: 'text', text: 'Array content message' }],
      },
    });
    expect(event.message).toBe('Array content message');
  });

  it('uses timestamp from message when available', () => {
    const ts = '2026-01-01T12:00:00Z';
    const event = normalizer.normalize({ type: 'system', timestamp: ts });
    expect(event.timestamp).toBe(new Date(ts).getTime());
  });
});
