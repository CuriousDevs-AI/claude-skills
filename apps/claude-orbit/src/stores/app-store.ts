import { create } from 'zustand';
import type { AgentInfo, OrbitEvent, SessionInfo, ToolExecution, FileChange } from '@claude-orbit/shared';

type NavPage = 'chat' | 'agents' | 'tools' | 'files' | 'git' | 'activity' | 'sessions';

interface AppState {
  currentPage: NavPage;
  setPage: (page: NavPage) => void;

  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  inspectorCollapsed: boolean;
  toggleInspector: () => void;

  claudeDetected: boolean;
  claudeVersion: string;
  claudePath: string;
  setClaudeInfo: (info: { found: boolean; path?: string; version?: string }) => void;

  workspacePath: string;
  gitBranch: string;
  gitStatus: string[];
  gitCommits: Array<{ hash: string; message: string; date: string; author: string }>;
  gitRemoteUrl: string;

  sessions: SessionInfo[];
  activeSessionId: string | null;
  addSession: (session: SessionInfo) => void;
  removeSession: (id: string) => void;
  setActiveSession: (id: string | null) => void;
  updateSession: (id: string, partial: Partial<SessionInfo>) => void;

  agents: AgentInfo[];
  addAgent: (agent: AgentInfo) => void;
  updateAgent: (id: string, partial: Partial<AgentInfo>) => void;
  removeAgent: (id: string) => void;
  clearAgents: () => void;

  events: OrbitEvent[];
  addEvent: (event: OrbitEvent) => void;
  clearEvents: () => void;

  toolExecutions: ToolExecution[];
  addToolExecution: (tool: ToolExecution) => void;
  updateToolExecution: (id: string, partial: Partial<ToolExecution>) => void;

  fileChanges: FileChange[];
  addFileChange: (change: FileChange) => void;
  clearFileChanges: () => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const MAX_EVENTS = 10000;

export const useAppStore = create<AppState>()((set) => ({
  currentPage: 'chat',
  setPage: (page) => set({ currentPage: page }),

  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  inspectorCollapsed: false,
  toggleInspector: () => set((s) => ({ inspectorCollapsed: !s.inspectorCollapsed })),

  claudeDetected: false,
  claudeVersion: '',
  claudePath: '',
  setClaudeInfo: (info) =>
    set({
      claudeDetected: info.found,
      claudeVersion: info.version || '',
      claudePath: info.path || '',
    }),

  workspacePath: '~/workspace',
  gitBranch: 'main',
  gitStatus: [],
  gitCommits: [],
  gitRemoteUrl: '',

  sessions: [],
  activeSessionId: null,
  addSession: (session) =>
    set((s) => ({ sessions: [...s.sessions, session] })),
  removeSession: (id) =>
    set((s) => ({
      sessions: s.sessions.filter((ses) => ses.id !== id),
      activeSessionId: s.activeSessionId === id ? null : s.activeSessionId,
    })),
  setActiveSession: (id) => set({ activeSessionId: id }),
  updateSession: (id, partial) =>
    set((s) => ({
      sessions: s.sessions.map((ses) =>
        ses.id === id ? { ...ses, ...partial } : ses
      ),
    })),

  agents: [],
  addAgent: (agent) => set((s) => ({ agents: [...s.agents, agent] })),
  updateAgent: (id, partial) =>
    set((s) => ({
      agents: s.agents.map((a) => (a.id === id ? { ...a, ...partial } : a)),
    })),
  removeAgent: (id) =>
    set((s) => ({ agents: s.agents.filter((a) => a.id !== id) })),
  clearAgents: () => set({ agents: [] }),

  events: [],
  addEvent: (event) =>
    set((s) => ({
      events: s.events.length >= MAX_EVENTS
        ? [...s.events.slice(-MAX_EVENTS + 1), event]
        : [...s.events, event],
    })),
  clearEvents: () => set({ events: [] }),

  toolExecutions: [],
  addToolExecution: (tool) =>
    set((s) => ({ toolExecutions: [...s.toolExecutions, tool] })),
  updateToolExecution: (id, partial) =>
    set((s) => ({
      toolExecutions: s.toolExecutions.map((t) =>
        t.id === id ? { ...t, ...partial } : t
      ),
    })),

  fileChanges: [],
  addFileChange: (change) =>
    set((s) => ({ fileChanges: [...s.fileChanges, change] })),
  clearFileChanges: () => set({ fileChanges: [] }),

  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
}));
