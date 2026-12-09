import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Inspector } from './components/layout/Inspector';
import { MainWorkspace } from './components/layout/MainWorkspace';
import { SettingsDrawer } from './components/settings/SettingsDrawer';
import { useAppStore } from './stores/app-store';
import { useSettingsStore } from './stores/settings-store';
import { useLiveData } from './hooks/use-live-data';

export function App() {
  const { sidebarCollapsed, inspectorCollapsed } = useAppStore();
  const { settings, settingsOpen } = useSettingsStore();
  const showInspector = settings.workspace.showInspector && !inspectorCollapsed;

  const setPage = useAppStore((s) => s.setPage);

  useLiveData();

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace('#', '') as any;
      if (hash && ['chat', 'agents', 'tools', 'files', 'git', 'activity', 'sessions'].includes(hash)) {
        setPage(hash);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [setPage]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--co-font-size', `${settings.appearance.fontSize}px`);
    root.style.setProperty('--co-radius', `${settings.appearance.borderRadius}px`);
    if (settings.appearance.reducedMotion) {
      root.style.setProperty('--co-transition', '0ms');
    } else {
      root.style.setProperty('--co-transition', '150ms ease');
    }
  }, [settings.appearance]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ background: 'var(--co-bg)' }}>
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar collapsed={sidebarCollapsed} />
        <MainWorkspace />
        {showInspector && <Inspector />}
      </div>
      {settingsOpen && <SettingsDrawer />}
    </div>
  );
}
