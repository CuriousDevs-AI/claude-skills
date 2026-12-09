import { useState, useRef, useEffect } from 'react';
import {
  Send, Terminal, Square, RotateCw, Bot, Wrench, FileText,
  GitBranch, Users, Zap, Activity, Clock, MessageSquare,
} from 'lucide-react';
import { useAppStore } from '../stores/app-store';

export function ChatPage() {
  const {
    agents, events, toolExecutions, fileChanges, sessions,
    gitBranch, gitCommits, workspacePath, claudeVersion,
  } = useAppStore();
  const [terminalMode, setTerminalMode] = useState(false);

  const runningAgents = agents.filter((a) => a.status === 'running');
  const waitingAgents = agents.filter((a) => a.status === 'waiting');
  const recentEvents = events.slice(-10).reverse();

  if (terminalMode) {
    return <TerminalView onExit={() => setTerminalMode(false)} />;
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Top Bar */}
      <div className="flex items-center px-4 py-2 border-b gap-2 shrink-0" style={{ borderColor: 'var(--co-border)' }}>
        <Activity size={15} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Dashboard</span>
        <div className="flex-1" />
        <button className="orbit-btn text-xs" onClick={() => setTerminalMode(true)}>
          <Terminal size={13} />
          Terminal
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4">
        <StatCard label="Running Agents" value={runningAgents.length} icon={Bot} color="#27D7A0" />
        <StatCard label="Tool Calls" value={toolExecutions.length} icon={Wrench} color="#4ade80" />
        <StatCard label="Files Changed" value={fileChanges.length} icon={FileText} color="#fbbf24" />
        <StatCard label="Total Events" value={events.length} icon={Zap} color="#818cf8" />
      </div>

      {/* Agent Status Cards */}
      {agents.length > 0 && (
        <div className="px-4 pb-3">
          <div className="text-[10px] font-medium mb-2 uppercase tracking-wider" style={{ color: 'var(--co-text-muted)' }}>
            Active Sessions
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {agents.map((agent) => {
              const isRunning = agent.status === 'running';
              const color = isRunning ? '#27D7A0' : agent.status === 'waiting' ? '#fbbf24' : 'var(--co-text-muted)';
              return (
                <div
                  key={agent.id}
                  className="orbit-panel p-3 flex items-start gap-3"
                  style={{ borderLeft: `3px solid ${color}` }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {isRunning && (
                        <span className="w-2 h-2 rounded-full animate-pulse shrink-0" style={{ background: color }} />
                      )}
                      <span className="text-xs font-medium truncate" style={{ color: 'var(--co-text)' }}>
                        {agent.name}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 uppercase font-bold ml-auto shrink-0" style={{
                        color,
                        background: `color-mix(in srgb, ${color} 12%, transparent)`,
                      }}>
                        {agent.status}
                      </span>
                    </div>
                    {agent.task && (
                      <div className="text-[10px] mb-1.5 line-clamp-2 leading-relaxed" style={{ color: 'var(--co-text-2)' }}>
                        {agent.task}
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-[9px]" style={{ color: 'var(--co-text-muted)' }}>
                      {agent.currentTool && (
                        <span className="flex items-center gap-1">
                          <Wrench size={8} style={{ color: '#4ade80' }} /> {agent.currentTool}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock size={8} />
                        {formatElapsed(agent.startTime)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Live Event Feed */}
      <div className="px-4 pb-4 flex-1">
        <div className="text-[10px] font-medium mb-2 uppercase tracking-wider" style={{ color: 'var(--co-text-muted)' }}>
          Live Event Feed
        </div>
        <div className="orbit-panel overflow-hidden">
          {recentEvents.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <span className="text-xs" style={{ color: 'var(--co-text-muted)' }}>Waiting for events...</span>
            </div>
          ) : (
            recentEvents.map((evt) => {
              const typeColor = getEventColor(evt.type);
              return (
                <div key={evt.id} className="flex items-start gap-3 px-3 py-2 border-b last:border-0" style={{ borderColor: 'color-mix(in srgb, var(--co-border) 50%, transparent)' }}>
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: typeColor }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[9px] font-bold uppercase" style={{ color: typeColor }}>
                        {evt.type.replace(/_/g, ' ')}
                      </span>
                      {evt.agentName && (
                        <span className="text-[9px]" style={{ color: '#818cf8' }}>{evt.agentName}</span>
                      )}
                      <span className="text-[9px] ml-auto shrink-0" style={{ color: 'var(--co-text-muted)' }}>
                        {new Date(evt.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-[11px] leading-relaxed truncate" style={{ color: 'var(--co-text-2)' }}>
                      {evt.message}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: number; icon: React.ComponentType<{ size?: number }>; color: string;
}) {
  return (
    <div className="orbit-panel p-3 flex items-center gap-3" style={{ borderTop: `2px solid ${color}` }}>
      <div className="w-9 h-9 flex items-center justify-center" style={{ background: `color-mix(in srgb, ${color} 12%, transparent)` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <div className="text-xl font-bold" style={{ color: value > 0 ? 'var(--co-text)' : 'var(--co-text-muted)' }}>
          {value}
        </div>
        <div className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--co-text-muted)' }}>{label}</div>
      </div>
    </div>
  );
}

function getEventColor(type: string): string {
  if (type.includes('agent')) return '#818cf8';
  if (type.includes('tool')) return '#4ade80';
  if (type.includes('assistant')) return '#22d3ee';
  if (type.includes('user')) return '#27D7A0';
  if (type.includes('error')) return '#f87171';
  if (type.includes('file')) return '#fbbf24';
  return 'var(--co-text-muted)';
}

function formatElapsed(startTime: number): string {
  const elapsed = Math.round((Date.now() - startTime) / 1000);
  if (elapsed > 3600) return `${Math.floor(elapsed / 3600)}h ${Math.floor((elapsed % 3600) / 60)}m`;
  if (elapsed > 60) return `${Math.floor(elapsed / 60)}m`;
  return `${elapsed}s`;
}

function TerminalView({ onExit }: { onExit: () => void }) {
  const termRef = useRef<HTMLDivElement>(null);
  const [output, setOutput] = useState<string[]>([
    '\x1b[32m❯\x1b[0m Claude Orbit Terminal',
    '\x1b[90mType "claude" to start Claude Code, or use any shell command.\x1b[0m',
    '',
  ]);
  const [cmd, setCmd] = useState('');
  const inputFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputFieldRef.current?.focus();
  }, []);

  const handleCommand = () => {
    if (!cmd.trim()) return;
    setOutput((prev) => [...prev, `$ ${cmd}`]);
    if (cmd.trim() === 'exit') { onExit(); return; }
    setOutput((prev) => [
      ...prev,
      `[Orbit] Commands execute through the embedded terminal in Electron mode.`,
      `[Orbit] In web preview mode, use the native terminal instead.`,
      '',
    ]);
    setCmd('');
  };

  useEffect(() => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
  }, [output]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-2" style={{ borderColor: 'var(--co-border)' }}>
        <Terminal size={14} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Terminal</span>
        <div className="flex-1" />
        <button className="orbit-btn text-xs" onClick={onExit}><Square size={12} /> Close</button>
        <button className="orbit-btn text-xs" onClick={() => setOutput([])}><RotateCw size={12} /> Clear</button>
      </div>
      <div
        ref={termRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-5"
        style={{ background: 'var(--co-terminal-bg)', color: 'var(--co-text)' }}
        onClick={() => inputFieldRef.current?.focus()}
      >
        {output.map((line, i) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: ansiToHtml(line) }} />
        ))}
        <div className="flex items-center gap-1">
          <span style={{ color: 'var(--co-accent)' }}>❯</span>
          <input
            ref={inputFieldRef}
            type="text"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCommand(); }}
            className="bg-transparent border-none outline-none flex-1 font-mono text-xs"
            style={{ color: 'var(--co-text)' }}
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}

function ansiToHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\x1b\[32m/g, '<span style="color:var(--co-accent)">')
    .replace(/\x1b\[90m/g, '<span style="color:var(--co-text-muted)">')
    .replace(/\x1b\[0m/g, '</span>');
}
