import { Wrench, Clock, CheckCircle, XCircle, Loader, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '../stores/app-store';
import type { ToolExecution } from '@claude-orbit/shared';

export function ToolsPage() {
  const { toolExecutions } = useAppStore();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = search
    ? toolExecutions.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
    : toolExecutions;

  const sorted = [...filtered].reverse();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-3" style={{ borderColor: 'var(--co-border)' }}>
        <Wrench size={15} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Tool Executions</span>
        <span className="text-[10px] px-1.5 py-0.5" style={{ background: 'var(--co-surface-2)', color: 'var(--co-text-muted)', borderRadius: 'var(--co-radius)' }}>
          {toolExecutions.length}
        </span>
        <div className="flex-1" />
        <div className="relative flex items-center">
          <Search size={12} className="absolute left-2" style={{ color: 'var(--co-text-muted)' }} />
          <input
            type="text"
            placeholder="Filter tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="orbit-input pl-7 py-1 text-xs w-44"
          />
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Wrench size={36} style={{ color: 'var(--co-border)' }} />
          <div className="text-sm" style={{ color: 'var(--co-text-muted)' }}>No tool executions yet</div>
          <div className="text-xs" style={{ color: 'var(--co-text-muted)' }}>
            Tool calls will appear here as Claude Code uses them.
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--co-border)' }}>
                <Th>Status</Th>
                <Th>Tool</Th>
                <Th>Agent</Th>
                <Th>Duration</Th>
                <Th>Time</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((tool) => (
                <ToolRow
                  key={tool.id}
                  tool={tool}
                  expanded={expandedId === tool.id}
                  onToggle={() => setExpandedId(expandedId === tool.id ? null : tool.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="text-left px-4 py-2 font-medium" style={{ color: 'var(--co-text-muted)' }}>
      {children}
    </th>
  );
}

function ToolRow({ tool, expanded, onToggle }: { tool: ToolExecution; expanded: boolean; onToggle: () => void }) {
  const duration = tool.endTime
    ? `${((tool.endTime - tool.startTime) / 1000).toFixed(1)}s`
    : 'running';

  const StatusIcon = tool.status === 'running' ? Loader : tool.status === 'completed' ? CheckCircle : XCircle;
  const statusColor = tool.status === 'running' ? 'var(--co-accent)' : tool.status === 'completed' ? 'var(--co-success)' : 'var(--co-error)';

  return (
    <>
      <tr
        className="border-b cursor-pointer hover:bg-[var(--co-surface)]"
        style={{ borderColor: 'var(--co-border)' }}
        onClick={onToggle}
      >
        <td className="px-4 py-2">
          <StatusIcon
            size={13}
            className={tool.status === 'running' ? 'animate-spin-slow' : ''}
            style={{ color: statusColor }}
          />
        </td>
        <td className="px-4 py-2 font-medium" style={{ color: 'var(--co-text)' }}>{tool.name}</td>
        <td className="px-4 py-2" style={{ color: 'var(--co-text-muted)' }}>{tool.agentId || '—'}</td>
        <td className="px-4 py-2" style={{ color: 'var(--co-text-2)' }}>{duration}</td>
        <td className="px-4 py-2" style={{ color: 'var(--co-text-muted)' }}>
          {new Date(tool.startTime).toLocaleTimeString()}
        </td>
        <td className="px-4 py-2">
          {expanded ? <ChevronUp size={12} style={{ color: 'var(--co-text-muted)' }} /> : <ChevronDown size={12} style={{ color: 'var(--co-text-muted)' }} />}
        </td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={6} className="px-4 py-3" style={{ background: 'var(--co-surface)' }}>
            <div className="space-y-2">
              {tool.input && (
                <div>
                  <div className="text-[10px] font-medium mb-1" style={{ color: 'var(--co-text-muted)' }}>Input</div>
                  <pre className="text-[11px] p-2 overflow-x-auto whitespace-pre-wrap font-mono" style={{ background: 'var(--co-bg)', color: 'var(--co-text-2)', borderRadius: 'var(--co-radius)' }}>
                    {tool.input}
                  </pre>
                </div>
              )}
              {tool.output && (
                <div>
                  <div className="text-[10px] font-medium mb-1" style={{ color: 'var(--co-text-muted)' }}>Output</div>
                  <pre className="text-[11px] p-2 overflow-x-auto whitespace-pre-wrap font-mono max-h-40" style={{ background: 'var(--co-bg)', color: 'var(--co-text-2)', borderRadius: 'var(--co-radius)' }}>
                    {tool.output}
                  </pre>
                </div>
              )}
              {tool.error && (
                <div>
                  <div className="text-[10px] font-medium mb-1" style={{ color: 'var(--co-error)' }}>Error</div>
                  <pre className="text-[11px] p-2 overflow-x-auto whitespace-pre-wrap font-mono" style={{ background: 'var(--co-bg)', color: 'var(--co-error)', borderRadius: 'var(--co-radius)' }}>
                    {tool.error}
                  </pre>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
