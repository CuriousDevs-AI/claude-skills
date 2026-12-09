import { useEffect, useRef } from 'react';
import { useAppStore } from '../stores/app-store';
import { api, type RawAgent } from '../lib/api';
import type { AgentInfo, AgentStatus, SessionInfo, OrbitEvent, ToolExecution, FileChange } from '@claude-orbit/shared';

function mapAgentStatus(raw: RawAgent): AgentStatus {
  if (raw.status === 'busy') return 'running';
  if (raw.status === 'idle') return 'waiting';
  if (raw.state === 'blocked') return 'waiting';
  if (raw.kind === 'background') return raw.state === 'blocked' ? 'waiting' : 'running';
  return 'running';
}

function rawToAgent(raw: RawAgent): AgentInfo {
  const act = raw.activity;
  const lastTool = act.recentTools.length > 0 ? act.recentTools[act.recentTools.length - 1] : undefined;
  const lastAssistantMsg = [...act.recentMessages].reverse().find(m => m.role === 'assistant');

  const events: OrbitEvent[] = act.recentTools.slice(-8).map((t, i) => ({
    id: `${raw.sessionId}_tool_${i}`,
    type: 'tool_start' as const,
    timestamp: new Date(t.timestamp).getTime() || Date.now(),
    agentId: raw.sessionId,
    agentName: raw.name,
    toolName: t.name,
    message: `${t.name}: ${t.input_preview}`,
    level: 'info' as const,
  }));

  return {
    id: raw.sessionId,
    name: raw.name || `${raw.kind}-${raw.sessionId.slice(0, 8)}`,
    task: lastAssistantMsg?.text?.slice(0, 200) || raw.displayPath,
    status: mapAgentStatus(raw),
    currentTool: lastTool?.name || raw.status || raw.state || raw.kind,
    startTime: raw.startedAt,
    lastActivity: Date.now(),
    events,
  };
}

function rawToSession(raw: RawAgent): SessionInfo {
  return {
    id: raw.sessionId,
    name: raw.name || `${raw.kind}-${raw.sessionId.slice(0, 8)}`,
    workingDir: raw.cwd,
    startTime: raw.startedAt,
    status: raw.status === 'busy' ? 'active' : raw.state === 'blocked' ? 'idle' : 'active',
    pid: raw.pid,
  };
}

const POLL_INTERVAL = 4000;

export function useLiveData() {
  const store = useAppStore;
  const initRef = useRef(false);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    let mounted = true;

    async function poll() {
      if (!mounted) return;
      try {
        const [agentsRes, systemRes] = await Promise.all([
          api.getAgents().catch(() => ({ agents: [] as RawAgent[] })),
          api.getSystem().catch(() => null),
        ]);

        if (!mounted) return;
        const state = store.getState();

        if (systemRes) {
          state.setClaudeInfo({
            found: systemRes.claudeDetected,
            version: systemRes.claudeVersion,
            path: systemRes.claudePath,
          });
        }

        const rawAgents = agentsRes.agents;
        const newAgents = rawAgents.map(rawToAgent);
        const newSessions = rawAgents.map(rawToSession);

        const allTools: ToolExecution[] = [];
        const allFileChanges: FileChange[] = [];
        const allEvents: OrbitEvent[] = [];

        for (const raw of rawAgents) {
          const act = raw.activity;

          for (const t of act.recentTools) {
            allTools.push({
              id: `${raw.sessionId}_${t.timestamp}_${t.name}`,
              name: t.name,
              agentId: raw.sessionId,
              startTime: new Date(t.timestamp).getTime() || Date.now(),
              status: t.status,
              input: t.input_preview,
            });
          }

          for (const f of act.fileChanges) {
            allFileChanges.push({
              path: f.path,
              type: f.type === 'edit' ? 'modified' : f.type === 'write' ? 'created' : f.type === 'bash' ? 'modified' : 'modified',
              timestamp: Date.now(),
              agentId: raw.sessionId,
            });
          }

          for (const sub of act.subagents) {
            allEvents.push({
              id: `${raw.sessionId}_sub_${sub.timestamp}_${sub.name}`,
              type: 'agent_start',
              timestamp: new Date(sub.timestamp).getTime() || Date.now(),
              agentId: raw.sessionId,
              agentName: raw.name,
              message: `Subagent "${sub.name}": ${sub.description}`,
              level: 'info',
            });
          }

          for (const msg of act.recentMessages) {
            const evtType = msg.role === 'assistant' ? 'assistant_response' : 'user_prompt';
            allEvents.push({
              id: `${raw.sessionId}_msg_${msg.timestamp}_${msg.role}_${msg.text.slice(0, 20)}`,
              type: evtType as any,
              timestamp: new Date(msg.timestamp).getTime() || Date.now(),
              agentId: raw.sessionId,
              agentName: raw.name,
              message: msg.text.slice(0, 200),
              level: 'info',
            });
          }
        }

        if (!initRef.current && newAgents.length > 0) {
          initRef.current = true;
          for (const agent of newAgents) {
            allEvents.push({
              id: `evt_init_${agent.id}`,
              type: 'agent_start',
              timestamp: Date.now(),
              agentId: agent.id,
              agentName: agent.name,
              message: `Agent "${agent.name}" connected (${agent.currentTool})`,
              level: 'info',
            });
          }
        }

        const seenIds = new Set<string>();
        const uniqueEvents = allEvents.filter((e) => {
          if (seenIds.has(e.id)) return false;
          seenIds.add(e.id);
          return true;
        });
        uniqueEvents.sort((a, b) => a.timestamp - b.timestamp);

        const firstAgent = rawAgents[0];
        const wsUpdate: Record<string, any> = {};
        if (firstAgent) {
          wsUpdate.workspacePath = firstAgent.displayPath;
          wsUpdate.gitBranch = firstAgent.git.branch;
          wsUpdate.gitStatus = firstAgent.git.status;
          wsUpdate.gitCommits = firstAgent.git.recentCommits;
          wsUpdate.gitRemoteUrl = firstAgent.git.remoteUrl;
        }

        store.setState({
          agents: newAgents,
          sessions: newSessions,
          activeSessionId: newSessions.length > 0 ? newSessions[0].id : null,
          toolExecutions: allTools.slice(-80),
          fileChanges: allFileChanges,
          events: uniqueEvents.slice(-300),
          ...wsUpdate,
        });
      } catch {}
    }

    poll();
    timer = setInterval(poll, POLL_INTERVAL);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);
}
