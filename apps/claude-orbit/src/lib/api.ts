const BASE = '/api';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json();
}

export interface ToolCall {
  name: string;
  timestamp: string;
  input_preview: string;
  status: 'completed' | 'running' | 'error';
}

export interface ChatMessage {
  role: 'assistant' | 'user' | 'system';
  text: string;
  timestamp: string;
}

export interface SubagentInfo {
  name: string;
  description: string;
  timestamp: string;
}

export interface FileChangeInfo {
  path: string;
  type: 'edit' | 'write' | 'read' | 'bash';
}

export interface SessionActivity {
  sessionId: string;
  recentTools: ToolCall[];
  recentMessages: ChatMessage[];
  subagents: SubagentInfo[];
  fileChanges: FileChangeInfo[];
  stats: {
    totalToolCalls: number;
    totalMessages: number;
    totalSubagents: number;
    totalFileEdits: number;
    totalBashCmds: number;
  };
}

export interface GitInfo {
  branch: string;
  status: string[];
  recentCommits: Array<{ hash: string; message: string; date: string; author: string }>;
  remoteUrl: string;
}

export interface RawAgent {
  id?: string;
  pid?: number;
  cwd: string;
  kind: 'interactive' | 'background' | 'task';
  startedAt: number;
  sessionId: string;
  name?: string;
  status?: string;
  state?: string;
  displayPath: string;
  activity: SessionActivity;
  git: GitInfo;
}

export interface SystemInfo {
  claudeVersion: string;
  claudePath: string;
  claudeDetected: boolean;
  hostname: string;
  user: string;
  platform: string;
  nodeVersion: string;
}

export interface WorkspaceInfo {
  cwd: string;
  displayPath: string;
  git: GitInfo;
}

export const api = {
  getAgents: () => get<{ agents: RawAgent[] }>('/agents'),
  getSession: (id: string) => get<SessionActivity>(`/session?id=${encodeURIComponent(id)}`),
  getSystem: () => get<SystemInfo>('/system'),
  getWorkspace: (cwd?: string) =>
    get<WorkspaceInfo>(`/workspace${cwd ? `?cwd=${encodeURIComponent(cwd)}` : ''}`),
  getGit: (cwd?: string) =>
    get<GitInfo>(`/git${cwd ? `?cwd=${encodeURIComponent(cwd)}` : ''}`),
  health: () => get<{ ok: boolean; uptime: number }>('/health'),
};
