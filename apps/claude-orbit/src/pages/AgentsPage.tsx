import { useState } from 'react';
import { Bot, Clock, Wrench, AlertCircle, CheckCircle, XCircle, Loader, Filter } from 'lucide-react';
import { useAppStore } from '../stores/app-store';
import type { AgentInfo, AgentStatus } from '@claude-orbit/shared';
import clsx from 'clsx';

const STATUS_CONFIG: Record<AgentStatus, { color: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  queued: { color: 'var(--co-text-muted)', icon: Clock },
  running: { color: 'var(--co-accent)', icon: Loader },
  waiting: { color: 'var(--co-warning)', icon: Clock },
  completed: { color: 'var(--co-success)', icon: CheckCircle },
  failed: { color: 'var(--co-error)', icon: XCircle },
  cancelled: { color: 'var(--co-text-muted)', icon: XCircle },
};

type FilterOption = 'all' | AgentStatus;

export function AgentsPage() {
  const { agents } = useAppStore();
  const [filter, setFilter] = useState<FilterOption>('all');
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);

  const filtered = filter === 'all' ? agents : agents.filter((a) => a.status === filter);
  const selected = agents.find((a) => a.id === selectedAgent);

  return (
    <div className="flex h-full">
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex items-center px-4 py-2 border-b gap-3" style={{ borderColor: 'var(--co-border)' }}>
          <Bot size={15} style={{ color: 'var(--co-accent)' }} />
          <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>
            Agent Monitor
          </span>
          <span className="text-[10px] px-1.5 py-0.5" style={{ background: 'var(--co-surface-2)', color: 'var(--co-text-muted)', borderRadius: 'var(--co-radius)' }}>
            {agents.length} total
          </span>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            <Filter size={12} style={{ color: 'var(--co-text-muted)' }} />
            {(['all', 'running', 'completed', 'failed'] as FilterOption[]).map((f) => (
              <button
                key={f}
                className={clsx('orbit-btn text-[10px] py-1 px-2')}
                style={{
                  background: filter === f ? 'var(--co-accent)' : undefined,
                  color: filter === f ? '#0B0E10' : undefined,
                  borderColor: filter === f ? 'var(--co-accent)' : undefined,
                }}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyAgents />
        ) : (
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 content-start">
            {filtered.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                selected={selectedAgent === agent.id}
                onClick={() => setSelectedAgent(agent.id === selectedAgent ? null : agent.id)}
              />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <AgentDetail agent={selected} onClose={() => setSelectedAgent(null)} />
      )}
    </div>
  );
}

function AgentCard({ agent, selected, onClick }: { agent: AgentInfo; selected: boolean; onClick: () => void }) {
  const cfg = STATUS_CONFIG[agent.status];
  const Icon = cfg.icon;
  const elapsed = agent.endTime
    ? Math.round((agent.endTime - agent.startTime) / 1000)
    : Math.round((Date.now() - agent.startTime) / 1000);

  return (
    <button
      onClick={onClick}
      className={clsx('orbit-panel text-left p-3 transition-colors cursor-pointer w-full')}
      style={{
        borderColor: selected ? 'var(--co-accent)' : undefined,
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon
          size={14}
          className={agent.status === 'running' ? 'animate-spin-slow' : ''}
          style={{ color: cfg.color }}
        />
        <span className="text-xs font-medium truncate" style={{ color: 'var(--co-text)' }}>
          {agent.name}
        </span>
        <span
          className="ml-auto text-[10px] px-1.5 py-0.5 uppercase font-medium"
          style={{
            color: cfg.color,
            background: `color-mix(in srgb, ${cfg.color} 12%, transparent)`,
            borderRadius: 'var(--co-radius)',
          }}
        >
          {agent.status}
        </span>
      </div>

      {agent.task && (
        <div className="text-[11px] mb-1.5 truncate" style={{ color: 'var(--co-text-2)' }}>
          {agent.task}
        </div>
      )}

      <div className="flex items-center gap-3 text-[10px]" style={{ color: 'var(--co-text-muted)' }}>
        {agent.currentTool && (
          <span className="flex items-center gap-1">
            <Wrench size={10} />
            {agent.currentTool}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Clock size={10} />
          {elapsed}s
        </span>
      </div>
    </button>
  );
}

function AgentDetail({ agent, onClose }: { agent: AgentInfo; onClose: () => void }) {
  const cfg = STATUS_CONFIG[agent.status];

  return (
    <div
      className="w-[320px] border-l flex flex-col overflow-y-auto shrink-0"
      style={{ background: 'var(--co-surface)', borderColor: 'var(--co-border)' }}
    >
      <div className="flex items-center px-4 py-3 border-b" style={{ borderColor: 'var(--co-border)' }}>
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>{agent.name}</span>
        <button className="orbit-btn text-xs ml-auto py-1 px-2" onClick={onClose}>Close</button>
      </div>

      <div className="p-4 space-y-3">
        <DetailRow label="ID" value={agent.id} />
        <DetailRow label="Status" value={agent.status} color={cfg.color} />
        {agent.task && <DetailRow label="Task" value={agent.task} />}
        {agent.currentTool && <DetailRow label="Current Tool" value={agent.currentTool} />}
        <DetailRow label="Started" value={new Date(agent.startTime).toLocaleTimeString()} />
        {agent.endTime && <DetailRow label="Ended" value={new Date(agent.endTime).toLocaleTimeString()} />}
        {agent.parentId && <DetailRow label="Parent" value={agent.parentId} />}
      </div>

      {agent.events.length > 0 && (
        <div className="border-t px-4 py-3" style={{ borderColor: 'var(--co-border)' }}>
          <div className="text-[10px] font-medium mb-2" style={{ color: 'var(--co-text-muted)' }}>
            Events ({agent.events.length})
          </div>
          <div className="space-y-1">
            {agent.events.slice(-20).map((evt) => (
              <div key={evt.id} className="text-[10px] flex gap-2" style={{ color: 'var(--co-text-2)' }}>
                <span style={{ color: 'var(--co-text-muted)' }}>
                  {new Date(evt.timestamp).toLocaleTimeString()}
                </span>
                <span className="truncate">{evt.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-[10px]" style={{ color: 'var(--co-text-muted)' }}>{label}</span>
      <span className="text-xs text-right max-w-[180px] truncate" style={{ color: color || 'var(--co-text-2)' }}>
        {value}
      </span>
    </div>
  );
}

function EmptyAgents() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3">
      <Bot size={36} style={{ color: 'var(--co-border)' }} />
      <div className="text-sm" style={{ color: 'var(--co-text-muted)' }}>No agents active</div>
      <div className="text-xs max-w-72 text-center leading-relaxed" style={{ color: 'var(--co-text-muted)' }}>
        Agents will appear here when Claude Code launches subagents or background tasks.
        Start a Claude Code session to monitor agent activity.
      </div>
    </div>
  );
}
