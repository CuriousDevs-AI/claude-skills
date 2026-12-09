import http from 'node:http';
import { execSync, exec } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { homedir } from 'node:os';

const PORT = 5174;
const CLAUDE_PROJECTS_DIR = join(homedir(), '.claude', 'projects');
const TAIL_LINES = 800;

interface ClaudeAgent {
  id?: string;
  pid?: number;
  cwd: string;
  kind: 'interactive' | 'background' | 'task';
  startedAt: number;
  sessionId: string;
  name?: string;
  status?: string;
  state?: string;
}

interface ToolEntry {
  name: string;
  timestamp: string;
  input_preview: string;
  status: 'completed' | 'running' | 'error';
}

interface MsgEntry {
  role: 'assistant' | 'user';
  text: string;
  timestamp: string;
}

interface SubagentEntry {
  name: string;
  description: string;
  timestamp: string;
}

interface FileEntry {
  path: string;
  type: 'edit' | 'write' | 'read' | 'bash';
}

interface SessionActivity {
  sessionId: string;
  recentTools: ToolEntry[];
  recentMessages: MsgEntry[];
  subagents: SubagentEntry[];
  fileChanges: FileEntry[];
  stats: {
    totalToolCalls: number;
    totalMessages: number;
    totalSubagents: number;
    totalFileEdits: number;
    totalBashCmds: number;
  };
}

function runCmd(cmd: string, cwd?: string): string {
  try {
    return execSync(cmd, { cwd, encoding: 'utf-8', timeout: 8000 }).trim();
  } catch {
    return '';
  }
}

function runCmdAsync(cmd: string, cwd?: string): Promise<string> {
  return new Promise((resolve) => {
    exec(cmd, { cwd, encoding: 'utf-8', timeout: 12000, maxBuffer: 50 * 1024 * 1024 }, (err, stdout) => {
      resolve(err ? '' : (stdout || '').trim());
    });
  });
}

function getAgents(): ClaudeAgent[] {
  try {
    const raw = runCmd('claude agents --json');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function findSessionFile(sessionId: string): string | null {
  if (!existsSync(CLAUDE_PROJECTS_DIR)) return null;
  try {
    const dirs = readdirSync(CLAUDE_PROJECTS_DIR);
    for (const dir of dirs) {
      const fullDir = join(CLAUDE_PROJECTS_DIR, dir);
      const st = statSync(fullDir);
      if (!st.isDirectory()) continue;
      const jsonlPath = join(fullDir, `${sessionId}.jsonl`);
      if (existsSync(jsonlPath)) return jsonlPath;
    }
  } catch {}
  return null;
}

function parseSessionLines(raw: string, sessionId: string): SessionActivity {
  const activity: SessionActivity = {
    sessionId,
    recentTools: [],
    recentMessages: [],
    subagents: [],
    fileChanges: [],
    stats: { totalToolCalls: 0, totalMessages: 0, totalSubagents: 0, totalFileEdits: 0, totalBashCmds: 0 },
  };

  if (!raw) return activity;

  const lines = raw.split('\n').filter(Boolean);
  const seenFiles = new Set<string>();

  for (const line of lines) {
    try {
      const obj = JSON.parse(line);
      const type = obj.type;
      const ts = obj.timestamp || '';

      if (type === 'assistant' && obj.message?.content) {
        const content = obj.message.content;
        if (!Array.isArray(content)) continue;

        for (const block of content) {
          if (!block || typeof block !== 'object') continue;

          if (block.type === 'tool_use') {
            const toolName = block.name || '';
            const input = block.input || {};
            let preview = '';

            if (toolName === 'Bash') {
              preview = input.command?.slice(0, 150) || '';
              activity.stats.totalBashCmds++;
            } else if (toolName === 'Edit' || toolName === 'Write') {
              const fp = input.file_path || '';
              preview = fp.replace(/^\/Users\/[^/]+/, '~');
              if (!seenFiles.has(preview)) {
                seenFiles.add(preview);
                activity.fileChanges.push({ path: preview, type: toolName === 'Edit' ? 'edit' : 'write' });
              }
              activity.stats.totalFileEdits++;
            } else if (toolName === 'Read') {
              const fp = input.file_path || '';
              preview = fp.replace(/^\/Users\/[^/]+/, '~');
            } else if (toolName === 'Agent') {
              const desc = input.description || input.prompt?.slice(0, 100) || '';
              const subName = input.name || input.subagent_type || 'subagent';
              activity.subagents.push({ name: subName, description: desc, timestamp: ts });
              activity.stats.totalSubagents++;
              preview = desc;
            } else if (toolName === 'SendMessage') {
              preview = `to: ${input.to || '?'} — ${(input.message || '').slice(0, 80)}`;
            } else {
              preview = JSON.stringify(input).slice(0, 120);
            }

            activity.recentTools.push({
              name: toolName,
              timestamp: ts,
              input_preview: preview,
              status: 'completed',
            });
            activity.stats.totalToolCalls++;

          } else if (block.type === 'text' && typeof block.text === 'string') {
            const text = block.text.trim();
            if (text && text.length > 5) {
              activity.recentMessages.push({
                role: 'assistant',
                text: text.replace(/\n/g, ' ').slice(0, 300),
                timestamp: ts,
              });
              activity.stats.totalMessages++;
            }
          }
        }

      } else if (type === 'user') {
        const content = obj.message?.content;
        if (!content) continue;

        if (typeof content === 'string') {
          if (content.startsWith('<task-notification') ||
              content.startsWith('Another Claude session') ||
              content.startsWith('<agent-message') ||
              content.startsWith('<system-reminder') ||
              content.startsWith('<tool-result')) {
            continue;
          }
          const text = content.trim();
          if (text && text.length > 2) {
            activity.recentMessages.push({
              role: 'user',
              text: text.replace(/\n/g, ' ').slice(0, 300),
              timestamp: ts,
            });
            activity.stats.totalMessages++;
          }
        } else if (Array.isArray(content)) {
          for (const block of content) {
            if (typeof block === 'object' && block?.type === 'text' && block.text?.trim()) {
              const text = block.text.trim();
              if (text.length > 2 &&
                  !text.startsWith('<task-notification') &&
                  !text.startsWith('<system-reminder')) {
                activity.recentMessages.push({
                  role: 'user',
                  text: text.replace(/\n/g, ' ').slice(0, 300),
                  timestamp: ts,
                });
                activity.stats.totalMessages++;
              }
            }
          }
        }
      }
    } catch {}
  }

  activity.recentTools = activity.recentTools.slice(-30);
  activity.recentMessages = activity.recentMessages.slice(-20);
  activity.subagents = activity.subagents.slice(-15);
  activity.fileChanges = activity.fileChanges.slice(-30);

  return activity;
}

async function readSessionActivityAsync(sessionId: string): Promise<SessionActivity> {
  const filePath = findSessionFile(sessionId);
  if (!filePath) {
    return parseSessionLines('', sessionId);
  }
  const raw = await runCmdAsync(`tail -${TAIL_LINES} "${filePath}"`);
  return parseSessionLines(raw, sessionId);
}

function getGitInfo(cwd: string) {
  const branch = runCmd('git rev-parse --abbrev-ref HEAD', cwd);
  const statusRaw = runCmd('git status --porcelain', cwd);
  const status = statusRaw ? statusRaw.split('\n').filter(Boolean) : [];
  const logRaw = runCmd('git log --oneline --format="%h|%s|%cr|%an" -10', cwd);
  const recentCommits = logRaw
    ? logRaw.split('\n').filter(Boolean).map((line) => {
        const [hash, message, date, author] = line.split('|');
        return { hash, message, date, author };
      })
    : [];
  const remoteUrl = runCmd('git remote get-url origin', cwd);
  return { branch, status, recentCommits, remoteUrl };
}

function getSystemInfo() {
  const claudeVersion = runCmd('claude --version');
  const claudePath = runCmd('which claude');
  const hostname = runCmd('hostname');
  const user = runCmd('whoami');
  return {
    claudeVersion,
    claudePath,
    claudeDetected: !!claudePath,
    hostname,
    user,
    platform: process.platform,
    nodeVersion: process.version,
  };
}

function jsonReply(res: http.ServerResponse, data: unknown) {
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const path = url.pathname;

  try {
    if (path === '/api/agents') {
      const agents = getAgents();
      const enriched = await Promise.all(
        agents.map(async (agent) => {
          const activity = await readSessionActivityAsync(agent.sessionId);
          const git = getGitInfo(agent.cwd);
          const displayPath = agent.cwd.replace(/^\/Users\/[^/]+/, '~');
          return { ...agent, displayPath, activity, git };
        })
      );
      jsonReply(res, { agents: enriched });
    } else if (path === '/api/session') {
      const sessionId = url.searchParams.get('id');
      if (!sessionId) {
        res.writeHead(400);
        res.end('Missing id param');
        return;
      }
      const activity = await readSessionActivityAsync(sessionId);
      jsonReply(res, activity);
    } else if (path === '/api/system') {
      jsonReply(res, getSystemInfo());
    } else if (path === '/api/workspace') {
      const cwd = url.searchParams.get('cwd') || process.cwd();
      const git = getGitInfo(cwd);
      const displayPath = cwd.replace(/^\/Users\/[^/]+/, '~');
      jsonReply(res, { cwd, displayPath, git });
    } else if (path === '/api/git') {
      const cwd = url.searchParams.get('cwd') || process.cwd();
      jsonReply(res, getGitInfo(cwd));
    } else if (path === '/api/health') {
      jsonReply(res, { ok: true, uptime: process.uptime() });
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  } catch (err: any) {
    console.error(`[Orbit API] Error on ${path}:`, err?.message?.slice(0, 200));
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Internal error' }));
  }
});

server.listen(PORT, () => {
  console.log(`[Orbit API] Running on http://localhost:${PORT}`);
});
