import type { OrbitEvent, OrbitEventType } from '@claude-orbit/shared';
import type { StreamJsonMessage } from './stream-parser';

let eventCounter = 0;

function nextId(): string {
  return `evt_${Date.now()}_${++eventCounter}`;
}

export class EventNormalizer {
  normalize(msg: StreamJsonMessage): OrbitEvent {
    const base: OrbitEvent = {
      id: nextId(),
      type: this.mapType(msg),
      timestamp: msg.timestamp ? new Date(msg.timestamp).getTime() : Date.now(),
      message: this.extractMessage(msg),
      level: this.inferLevel(msg),
      details: msg as Record<string, unknown>,
    };

    if (msg.tool_name) {
      base.toolName = msg.tool_name;
    }

    return base;
  }

  private mapType(msg: StreamJsonMessage): OrbitEventType {
    const t = msg.type || '';
    const sub = msg.subtype || '';

    if (t === 'system' && sub === 'init') return 'session_start';
    if (t === 'human' || t === 'user') return 'user_prompt';
    if (t === 'assistant' && sub === 'text') return 'assistant_response';
    if (t === 'assistant' && sub === 'tool_use') return 'tool_start';
    if (t === 'tool_result' || t === 'result') return 'tool_complete';
    if (t === 'tool_error') return 'tool_error';
    if (t === 'permission') return 'permission_request';
    if (t === 'agent' && sub === 'start') return 'agent_start';
    if (t === 'agent' && (sub === 'complete' || sub === 'done')) return 'agent_complete';
    if (t === 'error') return 'execution_error';
    if (t === 'system') return 'system';

    return 'unknown';
  }

  private extractMessage(msg: StreamJsonMessage): string {
    if (msg.error) return msg.error;
    if (msg.tool_name) return `Tool: ${msg.tool_name}`;
    if (typeof msg.message === 'string') return msg.message;
    if (msg.message?.content && typeof msg.message.content === 'string') {
      return msg.message.content.slice(0, 200);
    }
    if (Array.isArray(msg.message?.content)) {
      const textBlock = (msg.message.content as Array<{ type: string; text?: string }>)
        .find(b => b.type === 'text');
      if (textBlock?.text) return textBlock.text.slice(0, 200);
    }
    return msg.type || 'Event';
  }

  private inferLevel(msg: StreamJsonMessage): OrbitEvent['level'] {
    if (msg.type === 'error' || msg.tool_error) return 'error';
    if (msg.type === 'warning') return 'warning';
    if (msg.type === 'system') return 'debug';
    return 'info';
  }
}
