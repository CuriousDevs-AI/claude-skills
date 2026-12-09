import { useState } from 'react';
import { Monitor, Plus, X, Play, Square, RefreshCw } from 'lucide-react';
import { useAppStore } from '../stores/app-store';

export function SessionsPage() {
  const { sessions, activeSessionId, setActiveSession, addSession, removeSession } = useAppStore();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCwd, setNewCwd] = useState('');

  const handleCreate = () => {
    if (!newName.trim()) return;
    const session = {
      id: `session_${Date.now()}`,
      name: newName.trim(),
      workingDir: newCwd.trim() || '~',
      startTime: Date.now(),
      status: 'active' as const,
    };
    addSession(session);
    setActiveSession(session.id);
    setNewName('');
    setNewCwd('');
    setCreating(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-3" style={{ borderColor: 'var(--co-border)' }}>
        <Monitor size={15} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Sessions</span>
        <span className="text-[10px] px-1.5 py-0.5" style={{ background: 'var(--co-surface-2)', color: 'var(--co-text-muted)', borderRadius: 'var(--co-radius)' }}>
          {sessions.length}
        </span>
        <div className="flex-1" />
        <button className="orbit-btn text-xs" onClick={() => setCreating(true)}>
          <Plus size={12} />
          New Session
        </button>
      </div>

      {creating && (
        <div className="p-4 border-b" style={{ borderColor: 'var(--co-border)', background: 'var(--co-surface)' }}>
          <div className="text-xs font-medium mb-2" style={{ color: 'var(--co-text)' }}>Create Session</div>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              placeholder="Session name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="orbit-input text-xs flex-1"
              autoFocus
            />
            <input
              type="text"
              placeholder="Working directory (optional)"
              value={newCwd}
              onChange={(e) => setNewCwd(e.target.value)}
              className="orbit-input text-xs flex-1"
            />
          </div>
          <div className="flex gap-2">
            <button className="orbit-btn orbit-btn-primary text-xs" onClick={handleCreate}>Create</button>
            <button className="orbit-btn text-xs" onClick={() => setCreating(false)}>Cancel</button>
          </div>
        </div>
      )}

      {sessions.length === 0 && !creating ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Monitor size={36} style={{ color: 'var(--co-border)' }} />
          <div className="text-sm" style={{ color: 'var(--co-text-muted)' }}>No sessions</div>
          <div className="text-xs" style={{ color: 'var(--co-text-muted)' }}>
            Create a session to launch Claude Code in a new terminal.
          </div>
          <button className="orbit-btn orbit-btn-primary text-xs mt-2" onClick={() => setCreating(true)}>
            <Plus size={12} />
            New Session
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="flex items-center gap-3 px-4 py-3 border-b cursor-pointer hover:bg-[var(--co-surface)]"
              style={{
                borderColor: 'var(--co-border)',
                background: activeSessionId === session.id ? 'var(--co-surface)' : undefined,
              }}
              onClick={() => setActiveSession(session.id)}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  background: session.status === 'active' ? 'var(--co-accent)' :
                              session.status === 'idle' ? 'var(--co-warning)' : 'var(--co-text-muted)',
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>{session.name}</div>
                <div className="text-[10px] font-mono truncate" style={{ color: 'var(--co-text-muted)' }}>
                  {session.workingDir}
                </div>
              </div>
              <span className="text-[10px]" style={{ color: 'var(--co-text-muted)' }}>
                {new Date(session.startTime).toLocaleTimeString()}
              </span>
              <button
                className="orbit-btn p-1"
                onClick={(e) => { e.stopPropagation(); removeSession(session.id); }}
                title="Remove session"
              >
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
