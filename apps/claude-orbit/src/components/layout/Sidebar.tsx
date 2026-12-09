import {
  MessageSquare, Bot, Wrench, FileText,
  GitBranch, Activity, Monitor,
} from 'lucide-react';
import { useAppStore } from '../../stores/app-store';
import clsx from 'clsx';

const NAV_ITEMS = [
  { id: 'chat' as const, label: 'Chat', icon: MessageSquare },
  { id: 'agents' as const, label: 'Agents', icon: Bot },
  { id: 'tools' as const, label: 'Tools', icon: Wrench },
  { id: 'files' as const, label: 'Files', icon: FileText },
  { id: 'git' as const, label: 'Git', icon: GitBranch },
  { id: 'activity' as const, label: 'Activity', icon: Activity },
  { id: 'sessions' as const, label: 'Sessions', icon: Monitor },
];

interface SidebarProps {
  collapsed: boolean;
}

export function Sidebar({ collapsed }: SidebarProps) {
  const { currentPage, setPage, agents } = useAppStore();
  const runningAgents = agents.filter((a) => a.status === 'running').length;

  return (
    <nav
      className={clsx(
        'flex flex-col border-r shrink-0 overflow-hidden transition-all',
        collapsed ? 'w-0 border-r-0' : 'w-[200px]'
      )}
      style={{ background: 'var(--co-sidebar-bg)', borderColor: 'var(--co-border)' }}
    >
      <div className="flex flex-col py-2 gap-0.5 px-2">
        {NAV_ITEMS.map((item) => {
          const active = currentPage === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={clsx(
                'flex items-center gap-2.5 px-2.5 py-2 text-xs transition-colors w-full text-left',
                active
                  ? 'font-medium'
                  : 'hover:bg-[var(--co-surface)]'
              )}
              style={{
                color: active ? 'var(--co-text)' : 'var(--co-text-2)',
                background: active ? 'var(--co-surface)' : undefined,
                borderRadius: 'var(--co-radius)',
              }}
            >
              <Icon size={15} style={{ color: active ? 'var(--co-accent)' : undefined }} />
              <span>{item.label}</span>
              {item.id === 'agents' && runningAgents > 0 && (
                <span
                  className="ml-auto text-[10px] px-1.5 py-0.5 font-medium"
                  style={{
                    background: 'color-mix(in srgb, var(--co-accent) 15%, transparent)',
                    color: 'var(--co-accent)',
                    borderRadius: 'var(--co-radius)',
                  }}
                >
                  {runningAgents}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-auto px-3 py-3 border-t text-[10px]" style={{ borderColor: 'var(--co-border)', color: 'var(--co-text-muted)' }}>
        Claude Orbit v1.0.0
      </div>
    </nav>
  );
}
