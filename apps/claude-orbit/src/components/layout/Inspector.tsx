import { Bot, Wrench, FileText, GitBranch, TestTube, Clock } from 'lucide-react';
import { useAppStore } from '../../stores/app-store';

export function Inspector() {
  const { agents, toolExecutions, fileChanges, events } = useAppStore();

  const runningAgents = agents.filter((a) => a.status === 'running');
  const recentTools = toolExecutions.slice(-5).reverse();
  const recentFiles = fileChanges.slice(-8).reverse();
  const errorCount = events.filter((e) => e.level === 'error').length;

  return (
    <aside
      className="flex flex-col w-[280px] border-l shrink-0 overflow-y-auto"
      style={{ background: 'var(--co-surface)', borderColor: 'var(--co-border)' }}
    >
      <Section title="Active Agents" icon={Bot} count={runningAgents.length}>
        {runningAgents.length === 0 ? (
          <EmptyState text="No active agents" />
        ) : (
          runningAgents.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2 px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full animate-pulse-slow" style={{ background: 'var(--co-accent)' }} />
              <span className="text-xs truncate" style={{ color: 'var(--co-text)' }}>{agent.name}</span>
              <span className="ml-auto text-[10px]" style={{ color: 'var(--co-text-muted)' }}>
                {agent.currentTool || 'working'}
              </span>
            </div>
          ))
        )}
      </Section>

      <Section title="Execution Summary" icon={Clock}>
        <div className="grid grid-cols-2 gap-2 px-3 py-1">
          <StatItem label="Total Events" value={events.length} />
          <StatItem label="Agents" value={agents.length} />
          <StatItem label="Tools Run" value={toolExecutions.length} />
          <StatItem label="Errors" value={errorCount} error={errorCount > 0} />
        </div>
      </Section>

      <Section title="Tool Activity" icon={Wrench} count={recentTools.length}>
        {recentTools.length === 0 ? (
          <EmptyState text="No tool activity" />
        ) : (
          recentTools.map((tool) => (
            <div key={tool.id} className="flex items-center gap-2 px-3 py-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background:
                    tool.status === 'running' ? 'var(--co-accent)' :
                    tool.status === 'error' ? 'var(--co-error)' : 'var(--co-success)',
                }}
              />
              <span className="text-xs truncate" style={{ color: 'var(--co-text-2)' }}>{tool.name}</span>
            </div>
          ))
        )}
      </Section>

      <Section title="Changed Files" icon={FileText} count={recentFiles.length}>
        {recentFiles.length === 0 ? (
          <EmptyState text="No file changes" />
        ) : (
          recentFiles.map((file, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-1">
              <span
                className="text-[10px] font-medium w-3"
                style={{
                  color:
                    file.type === 'created' ? 'var(--co-success)' :
                    file.type === 'deleted' ? 'var(--co-error)' : 'var(--co-warning)',
                }}
              >
                {file.type === 'created' ? 'A' : file.type === 'deleted' ? 'D' : 'M'}
              </span>
              <span className="text-xs truncate" style={{ color: 'var(--co-text-2)' }}>
                {file.path.split('/').pop()}
              </span>
            </div>
          ))
        )}
      </Section>

      <Section title="Git" icon={GitBranch}>
        <div className="px-3 py-1">
          <span className="text-xs" style={{ color: 'var(--co-text-muted)' }}>Branch: main</span>
        </div>
      </Section>

      <Section title="Tests" icon={TestTube}>
        <EmptyState text="No test results" />
      </Section>
    </aside>
  );
}

function Section({ title, icon: Icon, count, children }: {
  title: string;
  icon: React.ComponentType<{ size?: number }>;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b" style={{ borderColor: 'var(--co-border)' }}>
      <div className="flex items-center gap-2 px-3 py-2">
        <Icon size={13} style={{ color: 'var(--co-text-muted)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text-2)' }}>{title}</span>
        {count !== undefined && count > 0 && (
          <span className="ml-auto text-[10px]" style={{ color: 'var(--co-text-muted)' }}>{count}</span>
        )}
      </div>
      <div className="pb-2">{children}</div>
    </div>
  );
}

function StatItem({ label, value, error }: { label: string; value: number; error?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px]" style={{ color: 'var(--co-text-muted)' }}>{label}</span>
      <span className="text-sm font-medium" style={{ color: error ? 'var(--co-error)' : 'var(--co-text)' }}>
        {value}
      </span>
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
