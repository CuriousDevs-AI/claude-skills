export type AgentStatus = 'queued' | 'running' | 'waiting' | 'completed' | 'failed' | 'cancelled';

export interface AgentInfo {
  id: string;
  name: string;
  parentId?: string;
  task?: string;
  status: AgentStatus;
  currentTool?: string;
  startTime: number;
  endTime?: number;
  lastActivity?: number;
  events: OrbitEvent[];
}

export type OrbitEventType =
  | 'session_start'
  | 'user_prompt'
  | 'assistant_response'
  | 'tool_start'
  | 'tool_complete'
  | 'tool_error'
  | 'permission_request'
  | 'agent_start'
  | 'agent_complete'
  | 'file_modified'
  | 'task_complete'
  | 'execution_error'
  | 'system'
  | 'unknown';

export interface OrbitEvent {
  id: string;
  type: OrbitEventType;
  timestamp: number;
  agentId?: string;
  agentName?: string;
  toolName?: string;
  message: string;
  details?: Record<string, unknown>;
  level: 'info' | 'warning' | 'error' | 'debug';
}

export interface SessionInfo {
  id: string;
  name: string;
  workingDir: string;
  startTime: number;
  status: 'active' | 'idle' | 'terminated';
  pid?: number;
}

export interface ToolExecution {
  id: string;
  name: string;
  agentId?: string;
  startTime: number;
  endTime?: number;
  status: 'running' | 'completed' | 'error';
  input?: string;
  output?: string;
  error?: string;
}

export interface FileChange {
  path: string;
  type: 'created' | 'modified' | 'deleted';
  timestamp: number;
  agentId?: string;
}

export interface OrbitSettings {
  general: {
    autoConnect: boolean;
    showNotifications: boolean;
    defaultWorkspace: string;
  };
  appearance: {
    theme: string;
    accentColor: string;
    fontFamily: string;
    fontSize: number;
    uiDensity: 'comfortable' | 'compact' | 'spacious';
    borderRadius: number;
    animations: boolean;
    reducedMotion: boolean;
  };
  agents: {
    layout: 'grid' | 'list';
    showCompleted: boolean;
    groupByStatus: boolean;
  };
  logs: {
    timestampFormat: '12h' | '24h';
    autoFollow: boolean;
    lineWrap: boolean;
    maxEvents: number;
  };
  workspace: {
    showInspector: boolean;
    sidebarWidth: number;
    inspectorWidth: number;
    defaultTab: string;
  };
  privacy: {
    redactSecrets: boolean;
    localOnly: boolean;
  };
}

export const DEFAULT_SETTINGS: OrbitSettings = {
  general: {
    autoConnect: true,
    showNotifications: true,
    defaultWorkspace: '',
  },
  appearance: {
    theme: 'orbit-dark',
    accentColor: '#27D7A0',
    fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace",
    fontSize: 13,
    uiDensity: 'comfortable',
    borderRadius: 0,
    animations: true,
    reducedMotion: false,
  },
  agents: {
    layout: 'grid',
    showCompleted: true,
    groupByStatus: false,
  },
  logs: {
    timestampFormat: '24h',
    autoFollow: true,
    lineWrap: false,
    maxEvents: 10000,
  },
  workspace: {
    showInspector: true,
    sidebarWidth: 220,
    inspectorWidth: 300,
    defaultTab: 'chat',
  },
  privacy: {
    redactSecrets: true,
    localOnly: true,
  },
};

export const IPC_CHANNELS = {
  TERMINAL_CREATE: 'terminal:create',
  TERMINAL_DATA: 'terminal:data',
  TERMINAL_RESIZE: 'terminal:resize',
  TERMINAL_CLOSE: 'terminal:close',
  TERMINAL_OUTPUT: 'terminal:output',
  TERMINAL_EXIT: 'terminal:exit',
  SESSION_LIST: 'session:list',
  SESSION_INFO: 'session:info',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
  SETTINGS_RESET: 'settings:reset',
  CLAUDE_DETECT: 'claude:detect',
  CLAUDE_VERSION: 'claude:version',
  APP_INFO: 'app:info',
  EVENTS_SUBSCRIBE: 'events:subscribe',
  EVENTS_UNSUBSCRIBE: 'events:unsubscribe',
  EVENT_RECEIVED: 'event:received',
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_MAXIMIZE: 'window:maximize',
  WINDOW_CLOSE: 'window:close',
} as const;
