import { useState, useRef, useEffect, useCallback } from 'react';
import { Activity, Search, Pause, Play, Trash2, Copy, ChevronDown } from 'lucide-react';
import { useAppStore } from '../stores/app-store';
import type { OrbitEvent } from '@claude-orbit/shared';

type LogTab = 'all' | 'tools' | 'agents' | 'files' | 'errors';

const TAB_OPTIONS: { id: LogTab; label: string }[] = [
  { id: 'all', label: 'Live Logs' },
  { id: 'tools', label: 'Tool Calls' },
  { id: 'agents', label: 'Agent Output' },
  { id: 'files', label: 'File Changes' },
  { id: 'errors', label: 'Errors' },
];

export function ActivityPage() {
  const { events, clearEvents } = useAppStore();
  const [tab, setTab] = useState<LogTab>('all');
  const [search, setSearch] = useState('');
  const [paused, setPaused] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);
  const wasAtBottom = useRef(true);

  const filtered = filterEvents(events, tab, search);
  const displayEvents = paused ? filtered : filtered;

  const scrollToBottom = useCallback(() => {
    if (autoScroll && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [autoScroll]);

  useEffect(() => {
    if (!paused) scrollToBottom();
  }, [events, paused, scrollToBottom]);

  const handleScroll = () => {
    if (!listRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    wasAtBottom.current = scrollHeight - scrollTop - clientHeight < 30;
    setAutoScroll(wasAtBottom.current);
  };

  const handleCopy = () => {
    const text = displayEvents.map(formatLogLine).join('\n');
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-2" style={{ borderColor: 'var(--co-border)' }}>
        <Activity size={15} style={{ color: 'var(--co-accent)' }} />
        <div className="flex gap-0.5">
          {TAB_OPTIONS.map((t) => (
            <button
              key={t.id}
              className="orbit-btn text-[10px] py-1 px-2"
              style={{
                background: tab === t.id ? 'var(--co-accent)' : undefined,
                color: tab === t.id ? '#0B0E10' : undefined,
                borderColor: tab === t.id ? 'var(--co-accent)' : undefined,
              }}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.id === 'errors' && events.filter((e) => e.level === 'error').length > 0 && (
                <span className="ml-1 text-[9px]" style={{ color: tab === t.id ? '#0B0E10' : 'var(--co-error)' }}>
                  {events.filter((e) => e.level === 'error').length}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="relative flex items-center">
          <Search size={12} className="absolute left-2" style={{ color: 'var(--co-text-muted)' }} />
          <input
            type="text"
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="orbit-input pl-7 py-1 text-xs w-40"
          />
        </div>
        <button className="orbit-btn p-1.5" onClick={() => setPaused(!paused)} title={paused ? 'Resume' : 'Pause'}>
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>
        <button className="orbit-btn p-1.5" onClick={handleCopy} title="Copy logs">
          <Copy size={12} />
        </button>
        <button className="orbit-btn p-1.5" onClick={clearEvents} title="Clear logs">
          <Trash2 size={12} />
        </button>
      </div>

      <div
        ref={listRef}
        className="flex-1 overflow-y-auto font-mono text-[11px] leading-5 p-1"
        style={{ background: 'var(--co-terminal-bg)' }}
        onScroll={handleScroll}
      >
        {displayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2">
            <Activity size={28} style={{ color: 'var(--co-border)' }} />
            <span className="text-xs" style={{ color: 'var(--co-text-muted)' }}>
              Waiting for events...
            </span>
          </div>
        ) : (
          displayEvents.map((evt) => <LogLine key={evt.id} event={evt} />)
        )}
      </div>

      {!autoScroll && (
        <button
          className="absolute bottom-16 right-8 orbit-btn text-xs shadow-lg"
          onClick={() => {
            setAutoScroll(true);
            scrollToBottom();
          }}
        >
          <ChevronDown size={12} />
          Scroll to bottom
        </button>
      )}
    </div>
  );
}

function LogLine({ event }: { event: OrbitEvent }) {
  const time = new Date(event.timestamp).toLocaleTimeString('en-US', { hour12: false });
  const typeLabel = event.type.replace(/_/g, ' ').toUpperCase().padEnd(16);

  return (
    <div className={`flex gap-2 px-3 py-0.5 hover:bg-[var(--co-surface)] log-${event.level}`}>
      <span style={{ color: 'var(--co-text-muted)' }}>[{time}]</span>
      <span className="w-32 shrink-0 uppercase" style={{
        color: event.level === 'error' ? 'var(--co-error)' :
               event.level === 'warning' ? 'var(--co-warning)' :
               event.type.includes('agent') ? 'var(--co-info)' :
               event.type.includes('tool') ? 'var(--co-accent)' :
               'var(--co-text-muted)',
      }}>
        {typeLabel}
      </span>
      {event.agentName && (
        <span style={{ color: 'var(--co-info)' }}>[{event.agentName}]</span>
      )}
      <span className="truncate" style={{ color: 'var(--co-text-2)' }}>{event.message}</span>
    </div>
  );
}

function filterEvents(events: OrbitEvent[], tab: LogTab, search: string): OrbitEvent[] {
  let result = events;
  switch (tab) {
    case 'tools':
      result = events.filter((e) => e.type.includes('tool'));
      break;
    case 'agents':
      result = events.filter((e) => e.type.includes('agent') || e.type === 'assistant_response');
      break;
    case 'files':
      result = events.filter((e) => e.type === 'file_modified');
      break;
    case 'errors':
      result = events.filter((e) => e.level === 'error');
      break;
  }
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (e) => e.message.toLowerCase().includes(q) || e.type.includes(q) || (e.agentName?.toLowerCase().includes(q))
    );
  }
  return result;
}

function formatLogLine(event: OrbitEvent): string {
  const time = new Date(event.timestamp).toLocaleTimeString('en-US', { hour12: false });
  return `[${time}] ${event.type.toUpperCase().padEnd(16)} ${event.message}`;
}
