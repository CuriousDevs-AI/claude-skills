import { EventEmitter } from 'events';

export interface StreamJsonMessage {
  type: string;
  subtype?: string;
  timestamp?: string;
  session_id?: string;
  message?: {
    role?: string;
    content?: unknown;
    model?: string;
  };
  tool_name?: string;
  tool_input?: unknown;
  tool_result?: unknown;
  error?: string;
  [key: string]: unknown;
}

export class StreamJsonParser extends EventEmitter {
  private buffer = '';

  feed(data: string): void {
    this.buffer += data;
    const lines = this.buffer.split('\n');
    this.buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const parsed: StreamJsonMessage = JSON.parse(trimmed);
        this.emit('message', parsed);
      } catch {
        this.emit('raw', trimmed);
      }
    }
  }

  flush(): void {
    if (this.buffer.trim()) {
      try {
        const parsed: StreamJsonMessage = JSON.parse(this.buffer.trim());
        this.emit('message', parsed);
      } catch {
        this.emit('raw', this.buffer.trim());
      }
      this.buffer = '';
    }
  }

  reset(): void {
    this.buffer = '';
  }
}
