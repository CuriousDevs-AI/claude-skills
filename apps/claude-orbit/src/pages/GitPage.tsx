import { GitBranch, GitCommit, GitPullRequest } from 'lucide-react';

export function GitPage() {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-3" style={{ borderColor: 'var(--co-border)' }}>
        <GitBranch size={15} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Git</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="orbit-panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <GitBranch size={14} style={{ color: 'var(--co-accent)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Branch</span>
          </div>
          <div className="text-sm font-mono" style={{ color: 'var(--co-text-2)' }}>main</div>
          <div className="text-[10px] mt-1" style={{ color: 'var(--co-text-muted)' }}>
            Git status is observed from Claude Code tool executions.
          </div>
        </div>

        <div className="orbit-panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <GitCommit size={14} style={{ color: 'var(--co-info)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Recent Commits</span>
          </div>
          <div className="text-xs" style={{ color: 'var(--co-text-muted)' }}>
            Commit activity will be captured from Claude Code git operations.
          </div>
        </div>

        <div className="orbit-panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <GitPullRequest size={14} style={{ color: 'var(--co-success)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Pull Requests</span>
          </div>
          <div className="text-xs" style={{ color: 'var(--co-text-muted)' }}>
            PR creation events will appear when Claude Code interacts with GitHub.
          </div>
        </div>
      </div>
    </div>
  );
}
