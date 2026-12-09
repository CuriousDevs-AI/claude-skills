import { useState, useEffect } from 'react';
import {
  Bot, Clock, Wrench, CheckCircle, XCircle, Loader, Filter,
  FileText, Terminal, MessageSquare, Users, Hash,
  Zap, Send, Eye, PenLine, Code, Activity,
} from 'lucide-react';
import { useAppStore } from '../stores/app-store';
import type { AgentInfo, AgentStatus } from '@claude-orbit/shared';

const STATUS_CONFIG: Record<AgentStatus, { color: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  queued: { color: '#94a3b8', icon: Clock },
  running: { color: '#27D7A0', icon: Loader },
  waiting: { color: '#fbbf24', icon: Clock },
  completed: { color: '#4ade80', icon: CheckCircle },
  failed: { color: '#f87171', icon: XCircle },
  cancelled: { color: '#94a3b8', icon: XCircle },
};

const TOOL_STYLES: Record<string, { color: string; bg: string; icon: React.ComponentType<{ size?: number }> }> = {
  Bash: { color: '#4ade80', bg: 'rgba(74,222,128,0.12)', icon: Terminal },
  Agent: { color: '#818cf8', bg: 'rgba(129,140,248,0.12)', icon: Users },
  Edit: { color: '#fbbf24', bg: 'rgba(251,191,36,0.12)', icon: PenLine },
  Write: { color: '#f97316', bg: 'rgba(249,115,22,0.12)', icon: FileText },
  Read: { color: '#22d3ee', bg: 'rgba(34,211,238,0.12)', icon: Eye },
  SendMessage: { color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', icon: Send },
  ToolSearch: { color: '#f472b6', bg: 'rgba(244,114,182,0.12)', icon: Zap },
  Artifact: { color: '#fb923c', bg: 'rgba(251,146,60,0.12)', icon: Code },
};

function getToolStyle(name: string) {
  if (TOOL_STYLES[name]) return TOOL_STYLES[name];
  if (name.startsWith('mcp__')) return { color: '#38bdf8', bg: 'rgba(56,189,248,0.12)', icon: Zap };
  return { color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', icon: Wrench };
}

type TabId = 'tools' | 'files' | 'subs' | 'messages';

export function AgentsPage() {
  const { agents, toolExecutions, fileChanges, events } = useAppStore();
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('tools');

  useEffect(() => {
    if (agents.length > 0 && !selectedAgent) {
      const running = agents.find((a) => a.status === 'running');
      setSelectedAgent(running?.id || agents[0].id);
    }
  }, [agents, selectedAgent]);

  const selected = agents.find((a) => a.id === selectedAgent);

  const agentTools = selected ? toolExecutions.filter((t) => t.agentId === selected.id).slice(-50) : [];
  const agentFiles = selected ? fileChanges.filter((f) => f.agentId === selected.id) : [];
  const agentEvents = selected ? events.filter((e) => e.agentId === selected.id) : [];
  const agentMessages = agentEvents.filter((e) => e.type === 'assistant_response' || e.type === 'user_prompt');
  const agentSubagents = agentEvents.filter((e) => e.type === 'agent_start' && e.message.startsWith('Subagent'));

  const tabs = [
    { id: 'tools' as const, label: 'Tools', count: agentTools.length, color: '#4ade80', icon: Wrench },
    { id: 'files' as const, label: 'Files', count: agentFiles.length, color: '#fbbf24', icon: FileText },
    { id: 'subs' as const, label: 'Sub-agents', count: agentSubagents.length, color: '#818cf8', icon: Users },
    { id: 'messages' as const, label: 'Messages', count: agentMessages.length, color: '#22d3ee', icon: MessageSquare },
  ];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left — Agent List */}
      <div className="w-[240px] shrink-0 border-r flex flex-col overflow-hidden" style={{ borderColor: 'var(--co-border)', background: 'var(--co-surface)' }}>
        <div className="flex items-center gap-2 px-3 py-2.5 border-b shrink-0" style={{ borderColor: 'var(--co-border)' }}>
          <Bot size={14} style={{ color: '#27D7A0' }} />
          <span className="text-[11px] font-semibold" style={{ color: 'var(--co-text)' }}>Agents</span>
          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5" style={{ background: 'rgba(39,215,160,0.12)', color: '#27D7A0' }}>
            {agents.length}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto">
          {agents.map((agent) => {
            const cfg = STATUS_CONFIG[agent.status];
            const Icon = cfg.icon;
            const isActive = selectedAgent === agent.id;
            const toolName = agent.currentTool || '';
            const ts = getToolStyle(toolName);
            return (
              <button
                key={agent.id}
                className="w-full text-left px-3 py-3 border-b transition-all"
                style={{
                  borderColor: 'var(--co-border)',
                  background: isActive ? 'var(--co-bg)' : undefined,
                  borderLeft: isActive ? `3px solid ${cfg.color}` : '3px solid transparent',
                }}
                onClick={() => { setSelectedAgent(agent.id); setActiveTab('tools'); }}
              >
                <div className="flex items-center gap-2 mb-1">
                  {agent.status === 'running' ? (
                    <span className="w-2 h-2 rounded-full animate-pulse shrink-0" style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.color}` }} />
                  ) : (
                    <Icon size={11} style={{ color: cfg.color }} />
                  )}
                  <span className="text-[11px] font-semibold truncate" style={{ color: isActive ? 'var(--co-text)' : 'var(--co-text-2)' }}>
                    {agent.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <span className="text-[9px] px-1.5 py-0.5 uppercase font-bold"
                    style={{ color: cfg.color, background: `color-mix(in srgb, ${cfg.color} 12%, transparent)` }}>
                    {agent.status}
                  </span>
                  {toolName && (
                    <span className="text-[9px] flex items-center gap-0.5 truncate" style={{ color: ts.color }}>
                      <ts.icon size={8} /> {toolName.replace(/^mcp__/, '').slice(0, 15)}
                    </span>
                  )}
                </div>
                <div className="text-[9px] mt-1 ml-4" style={{ color: 'var(--co-text-muted)' }}>
                  <Clock size={8} className="inline mr-1" />
                  {formatElapsed(agent.startTime, agent.endTime)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right — Agent Detail (inline, full area) */}
      <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--co-bg)' }}>
        {!selected ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <Bot size={40} style={{ color: 'var(--co-border)' }} />
            <span className="text-sm" style={{ color: 'var(--co-text-muted)' }}>Select an agent to view details</span>
          </div>
        ) : (
          <>
            {/* Agent Header */}
            <AgentHeader agent={selected} />

            {/* Stats / Tab Switcher */}
            <div className="grid grid-cols-4 shrink-0 border-b" style={{ borderColor: 'var(--co-border)' }}>
              {tabs.map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    className="flex items-center justify-center gap-2 py-3 transition-all cursor-pointer border-b-2"
                    style={{
                      borderColor: isActive ? tab.color : 'transparent',
                      background: isActive ? `color-mix(in srgb, ${tab.color} 5%, transparent)` : undefined,
                    }}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <div className="w-8 h-8 flex items-center justify-center" style={{
                      background: `color-mix(in srgb, ${tab.color} ${isActive ? '20' : '8'}%, transparent)`,
                    }}>
                      <TabIcon size={15} style={{ color: tab.color }} />
                    </div>
                    <div className="text-left">
                      <div className="text-xl font-bold leading-none" style={{ color: tab.count > 0 ? tab.color : 'var(--co-text-muted)' }}>
                        {tab.count}
                      </div>
                      <div className="text-[8px] uppercase tracking-widest font-medium" style={{ color: isActive ? tab.color : 'var(--co-text-muted)' }}>
                        {tab.label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'tools' && <ToolsTab tools={agentTools} />}
              {activeTab === 'files' && <FilesTab files={agentFiles} />}
              {activeTab === 'subs' && <SubagentsTab subagents={agentSubagents} />}
              {activeTab === 'messages' && <MessagesTab messages={agentMessages} />}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   AGENT HEADER
   ============================================================ */

function AgentHeader({ agent }: { agent: AgentInfo }) {
  const cfg = STATUS_CONFIG[agent.status];
  const elapsedStr = formatElapsed(agent.startTime, agent.endTime);
  const toolName = agent.currentTool || '';
  const ts = toolName ? getToolStyle(toolName) : null;

  return (
    <div className="px-5 py-3 border-b shrink-0 flex items-start gap-4" style={{ borderColor: 'var(--co-border)', background: 'var(--co-surface)' }}>
      {/* Status indicator */}
      <div className="mt-1">
        {agent.status === 'running' ? (
          <span className="block w-3.5 h-3.5 rounded-full animate-pulse" style={{ background: cfg.color, boxShadow: `0 0 14px ${cfg.color}` }} />
        ) : (
          <cfg.icon size={16} style={{ color: cfg.color }} />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold" style={{ color: 'var(--co-text)' }}>{agent.name}</span>
          <span className="text-[10px] px-2 py-0.5 uppercase font-bold"
            style={{ color: cfg.color, background: `color-mix(in srgb, ${cfg.color} 15%, transparent)` }}>
            {agent.status}
          </span>
          {ts && toolName && (
            <span className="text-[10px] flex items-center gap-1 px-2 py-0.5" style={{ color: ts.color, background: ts.bg }}>
              <ts.icon size={10} /> {toolName}
            </span>
          )}
        </div>
        {agent.task && (
          <div className="text-[11px] mt-1 leading-relaxed line-clamp-2" style={{ color: 'var(--co-text-2)' }}>{agent.task}</div>
        )}
        <div className="text-[10px] mt-1.5 flex items-center gap-4 flex-wrap" style={{ color: 'var(--co-text-muted)' }}>
          <span className="font-mono">{agent.id.slice(0, 24)}...</span>
          <span><Clock size={9} className="inline" /> {elapsedStr}</span>
          <span>Started {new Date(agent.startTime).toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   TAB CONTENTS
   ============================================================ */

function ToolsTab({ tools }: { tools: ReturnType<typeof useAppStore.getState>['toolExecutions'] }) {
  if (tools.length === 0) return <EmptyTab text="No tool calls recorded yet" icon={Wrench} />;

  const toolCounts: Record<string, number> = {};
  for (const t of tools) toolCounts[t.name] = (toolCounts[t.name] || 0) + 1;

  return (
    <div className="p-4">
      {/* Tool Summary Chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(toolCounts).map(([name, count]) => {
          const ts = getToolStyle(name);
          const TIcon = ts.icon;
          return (
            <div key={name} className="flex items-center gap-1.5 px-2.5 py-1.5" style={{ background: ts.bg }}>
              <TIcon size={12} style={{ color: ts.color }} />
              <span className="text-[11px] font-semibold" style={{ color: ts.color }}>{name}</span>
              <span className="text-[10px] font-bold ml-1 px-1.5 py-0.5" style={{
                background: `color-mix(in srgb, ${ts.color} 20%, transparent)`, color: ts.color,
              }}>{count}</span>
            </div>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="space-y-0">
        {tools.slice().reverse().map((tool, i) => {
          const ts = getToolStyle(tool.name);
          const TIcon = ts.icon;
          return (
            <div key={tool.id} className="flex gap-3 group">
              <div className="flex flex-col items-center w-8 shrink-0">
                <div className="w-8 h-8 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110" style={{ background: ts.bg }}>
                  <TIcon size={14} style={{ color: ts.color }} />
                </div>
                {i < tools.length - 1 && (
                  <div className="w-px flex-1 min-h-4" style={{ background: 'var(--co-border)' }} />
                )}
              </div>
              <div className="flex-1 pb-3 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-bold" style={{ color: ts.color }}>{tool.name}</span>
                  {tool.startTime && (
                    <span className="text-[9px] ml-auto" style={{ color: 'var(--co-text-muted)' }}>
                      {new Date(tool.startTime).toLocaleTimeString()}
                    </span>
                  )}
                </div>
                {tool.input && (
                  <div className="text-[11px] font-mono leading-relaxed break-all p-2 mt-1" style={{
                    background: 'var(--co-surface-2)', color: 'var(--co-text-2)', maxHeight: 80, overflow: 'hidden',
                  }}>
                    {tool.input}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FilesTab({ files }: { files: ReturnType<typeof useAppStore.getState>['fileChanges'] }) {
  if (files.length === 0) return <EmptyTab text="No file changes detected" icon={FileText} />;

  const added = files.filter((f) => f.type === 'created').length;
  const modified = files.filter((f) => f.type === 'modified').length;
  const deleted = files.filter((f) => f.type === 'deleted').length;

  return (
    <div className="p-4">
      <div className="flex gap-3 mb-4">
        {added > 0 && <FileStat label="Added" count={added} color="#4ade80" />}
        {modified > 0 && <FileStat label="Modified" count={modified} color="#fbbf24" />}
        {deleted > 0 && <FileStat label="Deleted" count={deleted} color="#f87171" />}
      </div>
      <div className="space-y-1">
        {files.slice().reverse().map((file, i) => {
          const isAdd = file.type === 'created';
          const isDel = file.type === 'deleted';
          const color = isAdd ? '#4ade80' : isDel ? '#f87171' : '#fbbf24';
          const bg = isAdd ? 'rgba(74,222,128,0.08)' : isDel ? 'rgba(248,113,113,0.08)' : 'rgba(251,191,36,0.08)';
          const label = isAdd ? 'A' : isDel ? 'D' : 'M';
          const fileName = file.path.split('/').pop() || file.path;
          const dirPath = file.path.split('/').slice(0, -1).join('/');
          return (
            <div key={i} className="flex items-center gap-3 px-3 py-2.5 group hover:bg-[var(--co-surface)]" style={{ borderLeft: `3px solid ${color}` }}>
              <span className="w-6 h-6 flex items-center justify-center text-[11px] font-bold shrink-0" style={{ color, background: bg }}>
                {label}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-mono font-medium" style={{ color: 'var(--co-text)' }}>{fileName}</div>
                <div className="text-[9px] font-mono truncate" style={{ color: 'var(--co-text-muted)' }}>{dirPath}</div>
              </div>
              <span className="text-[9px] uppercase font-bold px-2 py-0.5 shrink-0" style={{ color, background: bg }}>
                {file.type}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubagentsTab({ subagents }: { subagents: ReturnType<typeof useAppStore.getState>['events'] }) {
  if (subagents.length === 0) return <EmptyTab text="No sub-agents spawned" icon={Users} />;

  return (
    <div className="p-4 space-y-3">
      {subagents.slice().reverse().map((evt) => {
        const nameMatch = evt.message.match(/Subagent "([^"]+)"/);
        const descMatch = evt.message.match(/": (.+)$/);
        const name = nameMatch ? nameMatch[1] : 'subagent';
        const desc = descMatch ? descMatch[1] : evt.message;
        const isQA = name.includes('qa') || name.includes('veteran');
        const isFixer = name.includes('fixer') || name.includes('dev');
        const color = isQA ? '#22d3ee' : isFixer ? '#f97316' : '#818cf8';
        const bg = isQA ? 'rgba(34,211,238,0.08)' : isFixer ? 'rgba(249,115,22,0.08)' : 'rgba(129,140,248,0.08)';

        return (
          <div key={evt.id} className="p-4 transition-all hover:scale-[1.003]" style={{ background: bg, borderLeft: `3px solid ${color}` }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 flex items-center justify-center" style={{ background: `color-mix(in srgb, ${color} 20%, transparent)` }}>
                <Users size={16} style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold" style={{ color }}>{name}</span>
                <div className="text-[9px]" style={{ color: 'var(--co-text-muted)' }}>
                  {new Date(evt.timestamp).toLocaleTimeString()}
                </div>
              </div>
              <span className="text-[9px] px-2 py-0.5 uppercase font-bold" style={{ color, background: `color-mix(in srgb, ${color} 15%, transparent)` }}>
                spawned
              </span>
            </div>
            <div className="text-[11px] leading-relaxed ml-10" style={{ color: 'var(--co-text-2)' }}>{desc}</div>
          </div>
        );
      })}
    </div>
  );
}

function MessagesTab({ messages }: { messages: ReturnType<typeof useAppStore.getState>['events'] }) {
  if (messages.length === 0) return <EmptyTab text="No messages recorded" icon={MessageSquare} />;

  return (
    <div className="p-4 space-y-2">
      {messages.slice().reverse().map((evt) => {
        const isAssistant = evt.type === 'assistant_response';
        const color = isAssistant ? '#22d3ee' : '#27D7A0';
        const bg = isAssistant ? 'rgba(34,211,238,0.06)' : 'rgba(39,215,160,0.06)';
        const label = isAssistant ? 'Claude' : 'User';
        const icon = isAssistant ? '🤖' : '👤';

        return (
          <div key={evt.id} className="flex gap-3 p-3" style={{ background: bg, borderLeft: `3px solid ${color}` }}>
            <div className="w-8 h-8 flex items-center justify-center text-sm shrink-0" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)` }}>
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase" style={{ color }}>{label}</span>
                {evt.agentName && <span className="text-[9px]" style={{ color: '#818cf8' }}>{evt.agentName}</span>}
                <span className="text-[9px] ml-auto" style={{ color: 'var(--co-text-muted)' }}>
                  {new Date(evt.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="text-[11px] leading-relaxed" style={{ color: 'var(--co-text)' }}>
                {evt.message}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* --- Helpers --- */

function FileStat({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2" style={{ background: `color-mix(in srgb, ${color} 8%, transparent)` }}>
      <span className="text-lg font-bold" style={{ color }}>{count}</span>
      <span className="text-[10px] uppercase font-medium" style={{ color }}>{label}</span>
    </div>
  );
}

function EmptyTab({ text, icon: Icon }: { text: string; icon: React.ComponentType<{ size?: number }> }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <Icon size={40} style={{ color: 'var(--co-border)' }} />
      <span className="text-sm" style={{ color: 'var(--co-text-muted)' }}>{text}</span>
    </div>
  );
}

function formatElapsed(startTime: number, endTime?: number): string {
  const elapsed = Math.round(((endTime || Date.now()) - startTime) / 1000);
  if (elapsed > 86400) return `${Math.floor(elapsed / 86400)}d ${Math.floor((elapsed % 86400) / 3600)}h`;
  if (elapsed > 3600) return `${Math.floor(elapsed / 3600)}h ${Math.floor((elapsed % 3600) / 60)}m`;
  if (elapsed > 60) return `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`;
  return `${elapsed}s`;
}
