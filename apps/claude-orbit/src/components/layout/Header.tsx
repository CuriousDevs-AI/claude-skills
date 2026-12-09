import {
  Search, Settings, Bell, GitBranch, Folder,
  PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen,
  Orbit, Wifi, WifiOff,
} from 'lucide-react';
import { useAppStore } from '../../stores/app-store';
import { useSettingsStore } from '../../stores/settings-store';

export function Header() {
  const {
    sidebarCollapsed, toggleSidebar,
    inspectorCollapsed, toggleInspector,
    claudeDetected, claudeVersion,
    searchQuery, setSearchQuery,
    workspacePath, gitBranch, agents,
  } = useAppStore();
  const { openSettings } = useSettingsStore();

  return (
    <header
      className="drag-region flex items-center h-11 px-3 gap-3 border-b shrink-0 select-none"
      style={{ background: 'var(--co-header-bg)', borderColor: 'var(--co-border)' }}
    >
      <button className="no-drag orbit-btn p-1.5" onClick={toggleSidebar} title="Toggle sidebar">
        {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
      </button>

      <div className="no-drag flex items-center gap-2">
        <Orbit size={18} style={{ color: 'var(--co-accent)' }} />
        <span className="font-semibold text-sm" style={{ color: 'var(--co-text)' }}>
          Claude Orbit
        </span>
      </div>

      <div className="flex items-center gap-1.5 ml-4" style={{ color: 'var(--co-text-muted)' }}>
        <Folder size={13} />
        <span className="text-xs truncate max-w-40">{workspacePath}</span>
      </div>

      <div className="flex items-center gap-1.5" style={{ color: 'var(--co-text-muted)' }}>
        <GitBranch size={13} />
        <span className="text-xs">{gitBranch}</span>
      </div>

      <div className="flex-1" />

      <div className="no-drag relative flex items-center">
        <Search size={13} className="absolute left-2.5" style={{ color: 'var(--co-text-muted)' }} />
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="orbit-input pl-8 pr-3 py-1.5 w-52 text-xs"
        />
      </div>

      {agents.length > 0 && (
        <div className="no-drag flex items-center gap-1.5 text-xs" style={{ color: 'var(--co-accent)' }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--co-accent)' }} />
          <span>{agents.length} agent{agents.length !== 1 ? 's' : ''}</span>
        </div>
      )}

      <div className="no-drag flex items-center gap-1.5 text-xs" style={{ color: claudeDetected ? 'var(--co-success)' : 'var(--co-error)' }}>
        {claudeDetected ? <Wifi size={13} /> : <WifiOff size={13} />}
        <span>{claudeDetected ? (claudeVersion || 'Connected') : 'Not Connected'}</span>
      </div>

      <button className="no-drag orbit-btn p-1.5 relative" title="Notifications">
        <Bell size={15} />
      </button>

      <button className="no-drag orbit-btn p-1.5" onClick={openSettings} title="Settings">
        <Settings size={15} />
      </button>

      <button className="no-drag orbit-btn p-1.5" onClick={toggleInspector} title="Toggle inspector">
        {inspectorCollapsed ? <PanelRightOpen size={15} /> : <PanelRightClose size={15} />}
      </button>
    </header>
  );
}
