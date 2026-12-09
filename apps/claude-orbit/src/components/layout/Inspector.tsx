import { Bot, Wrench, FileText, GitBranch, Clock } from 'lucide-react';
import { useAppStore } from '../../stores/app-store';

const TOOL_COLORS: Record<string, string> = {
  Bash: '#4ade80',
  Agent: '#818cf8',
  Edit: '#fbbf24',
  Write: '#f97316',
  Read: '#22d3ee',
  SendMessage: '#a78bfa',
  ToolSearch: '#f472b6',
  Artifact: '#fb923c',
};

function toolColor(name: string): string {
  if (TOOL_COLORS[name]) return TOOL_COLORS[name];
  if (name.startsWith('mcp__')) return '#38bdf8';
  return 'var(--co-text-muted)';
}

export function Inspector() {
  const { agents, toolExecutions, fileChanges, events, gitBranch, gitCommits, sessions } = useAppStore();

  const runningAgents = agents.filter((a) => a.status === 'running');
  const recentTools = toolExecutions.slice(-8).reverse();
  const recentFiles = fileChanges.slice(-8).reverse();
  const errorCount = events.filter((e) => e.level === 'error').length;

  return (
    <aside
      className="flex flex-col w-[280px] border-l shrink-0 overflow-y-auto"
      style={{ background: 'var(--co-surface)', borderColor: 'var(--co-border)' }}
    >
      <Section title="Active Agents" icon={Bot} count={runningAgents.length} color="#27D7A0">
        {runningAgents.length === 0 ? (
          <EmptyState text="No active agents" />
        ) : (
          runningAgents.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2 px-3 py-1.5">
              <span className="w-2 h-2 rounded-full animate-pulse shrink-0" style={{ background: '#27D7A0' }} />
              <div className="flex-1 min-w-0">
                <span className="text-[11px] truncate block font-medium" style={{ color: 'var(--co-text)' }}>{agent.name}</span>
                {agent.currentTool && (
                  <span className="text-[9px] flex items-center gap-1" style={{ color: toolColor(agent.currentTool) }}>
                    <Wrench size={8} /> {agent.currentTool}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </Section>

      <Section title="Execution Summary" icon={Clock} color="#818cf8">
        <div className="grid grid-cols-3 gap-2 px-3 py-1">
          <StatItem label="Events" value={events.length} color="#818cf8" />
          <StatItem label="Agents" value={agents.length} color="#27D7A0" />
          <StatItem label="Tools" value={toolExecutions.length} color="#4ade80" />
          <StatItem label="Files" value={fileChanges.length} color="#fbbf24" />
          <StatItem label="Sessions" value={sessions.length} color="#22d3ee" />
          <StatItem label="Errors" value={errorCount} color={errorCount > 0 ? '#f87171' : 'var(--co-text-muted)'} />
        </div>
      </Section>

      <Section title="Tool Activity" icon={Wrench} count={recentTools.length} color="#4ade80">
        {recentTools.length === 0 ? (
          <EmptyState text="No tool activity" />
        ) : (
          recentTools.map((tool) => {
            const color = toolColor(tool.name);
            return (
              <div key={tool.id} className="flex items-start gap-2 px-3 py-1">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: color }} />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-medium" style={{ color }}>{tool.name}</span>
                  {tool.input && (
                    <div className="text-[9px] truncate font-mono" style={{ color: 'var(--co-text-muted)' }}>
                      {tool.input}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </Section>

      <Section title="Changed Files" icon={FileText} count={recentFiles.length} color="#fbbf24">
        {recentFiles.length === 0 ? (
          <EmptyState text="No file changes" />
        ) : (
          recentFiles.map((file, i) => {
            const isAdd = file.type === 'created';
            const isDel = file.type === 'deleted';
            const color = isAdd ? '#4ade80' : isDel ? '#f87171' : '#fbbf24';
            return (
              <div key={i} className="flex items-center gap-2 px-3 py-1">
                <span className="text-[10px] font-bold w-3" style={{ color }}>
                  {isAdd ? 'A' : isDel ? 'D' : 'M'}
                </span>
                <span className="text-[10px] truncate font-mono" style={{ color: 'var(--co-text-2)' }}>
                  {file.path}
                </span>
              </div>
            );
          })
        )}
      </Section>

      <Section title="Git" icon={GitBranch} color="#f97316">
        <div className="px-3 py-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px]" style={{ color: 'var(--co-text-muted)' }}>Branch:</span>
            <span className="text-xs font-mono font-medium" style={{ color: '#27D7A0' }}>{gitBranch}</span>
          </div>
          {gitCommits.slice(0, 3).map((c) => (
            <div key={c.hash} className="flex items-center gap-2 text-[10px]">
              <span className="font-mono shrink-0 font-medium" style={{ color: '#fbbf24' }}>{c.hash}</span>
              <span className="truncate" style={{ color: 'var(--co-text-2)' }}>{c.message}</span>
            </div>
          ))}
        </div>
      </Section>
    </aside>
  );
}

function Section({ title, icon: Icon, count, color, children }: {
  title: string;
  icon: React.ComponentType<{ size?: number }>;
  count?: number;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b" style={{ borderColor: 'var(--co-border)' }}>
      <div className="flex items-center gap-2 px-3 py-2">
        <Icon size={13} style={{ color: color || 'var(--co-text-muted)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text-2)' }}>{title}</span>
        {count !== undefined && count > 0 && (
          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5" style={{
            color: color || 'var(--co-text-muted)',
            background: color ? `color-mix(in srgb, ${color} 12%, transparent)` : 'var(--co-surface-2)',
          }}>
            {count}
          </span>
        )}
      </div>
      <div className="pb-2">{children}</div>
    </div>
  );
}

function StatItem({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center py-1">
      <span className="text-sm font-bold" style={{ color: value > 0 ? color : 'var(--co-text-muted)' }}>
        {value}
      </span>
      <span className="text-[8px] uppercase tracking-wider" style={{ color: 'var(--co-text-muted)' }}>{label}</span>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="px-3 py-1">
      <span className="text-[11px]" style={{ color: 'var(--co-text-muted)' }}>{text}</span>
    </div>
  );
}
