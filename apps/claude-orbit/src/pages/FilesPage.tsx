import { FileText, FilePlus, FileX, FileEdit } from 'lucide-react';
import { useAppStore } from '../stores/app-store';

export function FilesPage() {
  const { fileChanges } = useAppStore();
  const sorted = [...fileChanges].reverse();

  const stats = {
    created: fileChanges.filter((f) => f.type === 'created').length,
    modified: fileChanges.filter((f) => f.type === 'modified').length,
    deleted: fileChanges.filter((f) => f.type === 'deleted').length,
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-3" style={{ borderColor: 'var(--co-border)' }}>
        <FileText size={15} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>File Changes</span>
        <div className="flex gap-3 ml-4">
          <StatBadge icon={FilePlus} label="Added" count={stats.created} color="var(--co-success)" />
          <StatBadge icon={FileEdit} label="Modified" count={stats.modified} color="var(--co-warning)" />
          <StatBadge icon={FileX} label="Deleted" count={stats.deleted} color="var(--co-error)" />
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <FileText size={36} style={{ color: 'var(--co-border)' }} />
          <div className="text-sm" style={{ color: 'var(--co-text-muted)' }}>No file changes recorded</div>
          <div className="text-xs" style={{ color: 'var(--co-text-muted)' }}>
            File changes will appear here as Claude Code edits files.
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {sorted.map((file, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-2 border-b hover:bg-[var(--co-surface)]"
              style={{ borderColor: 'var(--co-border)' }}
            >
              <span
                className="text-[10px] font-bold w-4 text-center"
                style={{
                  color: file.type === 'created' ? 'var(--co-success)' : file.type === 'deleted' ? 'var(--co-error)' : 'var(--co-warning)',
                }}
              >
                {file.type === 'created' ? 'A' : file.type === 'deleted' ? 'D' : 'M'}
              </span>
              <span className="text-xs font-mono flex-1 truncate" style={{ color: 'var(--co-text)' }}>
                {file.path}
              </span>
              <span className="text-[10px]" style={{ color: 'var(--co-text-muted)' }}>
                {new Date(file.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatBadge({ icon: Icon, label, count, color }: {
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  count: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-1 text-[10px]" style={{ color }}>
      <Icon size={11} />
      <span>{count} {label}</span>
    </div>
  );
}
