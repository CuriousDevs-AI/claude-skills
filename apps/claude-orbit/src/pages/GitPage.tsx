import { GitBranch, GitCommit, FileText, ExternalLink } from 'lucide-react';
import { useAppStore } from '../stores/app-store';

export function GitPage() {
  const { gitBranch, gitCommits, gitStatus, gitRemoteUrl } = useAppStore();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-3" style={{ borderColor: 'var(--co-border)' }}>
        <GitBranch size={15} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Git</span>
        {gitRemoteUrl && (
          <span className="text-[10px] font-mono truncate max-w-80" style={{ color: 'var(--co-text-muted)' }}>
            {gitRemoteUrl.replace(/\.git$/, '').replace(/^https?:\/\/github\.com\//, '')}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="orbit-panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <GitBranch size={14} style={{ color: 'var(--co-accent)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Branch</span>
          </div>
          <div className="text-sm font-mono" style={{ color: 'var(--co-accent)' }}>{gitBranch || 'unknown'}</div>
        </div>

        {gitStatus.length > 0 && (
          <div className="orbit-panel p-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={14} style={{ color: 'var(--co-warning)' }} />
              <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Working Tree</span>
              <span className="text-[10px] px-1.5 py-0.5" style={{ background: 'var(--co-surface-2)', color: 'var(--co-warning)', borderRadius: 'var(--co-radius)' }}>
                {gitStatus.length} changed
              </span>
            </div>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {gitStatus.map((line, i) => {
                const code = line.slice(0, 2).trim();
                const file = line.slice(3);
                const color = code === 'A' || code === '??' ? 'var(--co-success)' :
                              code === 'D' ? 'var(--co-error)' : 'var(--co-warning)';
                return (
                  <div key={i} className="flex items-center gap-2 text-xs font-mono">
                    <span className="w-5 text-center" style={{ color }}>{code}</span>
                    <span style={{ color: 'var(--co-text-2)' }}>{file}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="orbit-panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <GitCommit size={14} style={{ color: 'var(--co-info)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Recent Commits</span>
            <span className="text-[10px] px-1.5 py-0.5" style={{ background: 'var(--co-surface-2)', color: 'var(--co-text-muted)', borderRadius: 'var(--co-radius)' }}>
              {gitCommits.length}
            </span>
          </div>
          {gitCommits.length === 0 ? (
            <div className="text-xs" style={{ color: 'var(--co-text-muted)' }}>No commits found</div>
          ) : (
            <div className="space-y-2">
              {gitCommits.map((commit) => (
                <div key={commit.hash} className="flex items-start gap-3 py-1.5 border-b last:border-0" style={{ borderColor: 'var(--co-border)' }}>
                  <span className="text-xs font-mono shrink-0" style={{ color: 'var(--co-warning)' }}>{commit.hash}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs truncate" style={{ color: 'var(--co-text)' }}>{commit.message}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: 'var(--co-text-muted)' }}>
                      {commit.author} · {commit.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
