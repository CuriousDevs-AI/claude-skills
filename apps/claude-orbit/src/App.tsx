import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Inspector } from './components/layout/Inspector';
import { MainWorkspace } from './components/layout/MainWorkspace';
import { SettingsDrawer } from './components/settings/SettingsDrawer';
import { useAppStore } from './stores/app-store';
import { useSettingsStore } from './stores/settings-store';

export function App() {
  const { sidebarCollapsed, inspectorCollapsed, setClaudeInfo } = useAppStore();
  const { settings, settingsOpen } = useSettingsStore();
  const showInspector = settings.workspace.showInspector && !inspectorCollapsed;

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.invoke('claude:detect').then((result) => {
        setClaudeInfo(result as { found: boolean; path?: string; version?: string });
      });
    } else {
      setClaudeInfo({ found: true, version: 'Web Mode', path: '' });
    }
  }, [setClaudeInfo]);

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
