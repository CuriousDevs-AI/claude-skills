import { describe, it, expect, vi } from 'vitest';
import { StreamJsonParser } from '@claude-orbit/event-adapter';

describe('StreamJsonParser', () => {
  it('parses complete JSON lines', () => {
    const parser = new StreamJsonParser();
    const handler = vi.fn();
    parser.on('message', handler);

    parser.feed('{"type":"system","subtype":"init"}\n');

    expect(handler).toHaveBeenCalledWith({ type: 'system', subtype: 'init' });
  });

  it('buffers partial lines', () => {
    const parser = new StreamJsonParser();
    const handler = vi.fn();
    parser.on('message', handler);

    parser.feed('{"type":');
    expect(handler).not.toHaveBeenCalled();

    parser.feed('"system"}\n');
    expect(handler).toHaveBeenCalledWith({ type: 'system' });
  });

  it('handles multiple lines in one feed', () => {
    const parser = new StreamJsonParser();
    const handler = vi.fn();
    parser.on('message', handler);

    parser.feed('{"type":"a"}\n{"type":"b"}\n');

    expect(handler).toHaveBeenCalledTimes(2);
    expect(handler).toHaveBeenCalledWith({ type: 'a' });
    expect(handler).toHaveBeenCalledWith({ type: 'b' });
  });

  it('emits raw for non-JSON lines', () => {
    const parser = new StreamJsonParser();
    const rawHandler = vi.fn();
    parser.on('raw', rawHandler);

    parser.feed('not json\n');

    expect(rawHandler).toHaveBeenCalledWith('not json');
  });

  it('flushes remaining buffer', () => {
    const parser = new StreamJsonParser();
    const handler = vi.fn();
    parser.on('message', handler);

    parser.feed('{"type":"flush"}');
    expect(handler).not.toHaveBeenCalled();

    parser.flush();
    expect(handler).toHaveBeenCalledWith({ type: 'flush' });
  });

  it('resets buffer', () => {
    const parser = new StreamJsonParser();
    const handler = vi.fn();
    parser.on('message', handler);

    parser.feed('{"partial":');
    parser.reset();
    parser.feed('{"fresh":"data"}\n');

    expect(handler).toHaveBeenCalledWith({ fresh: 'data' });
  });

  it('skips empty lines', () => {
    const parser = new StreamJsonParser();
    const handler = vi.fn();
    const rawHandler = vi.fn();
    parser.on('message', handler);
    parser.on('raw', rawHandler);

    parser.feed('\n\n{"type":"ok"}\n\n');

    expect(handler).toHaveBeenCalledTimes(1);
    expect(rawHandler).not.toHaveBeenCalled();
  });
});
