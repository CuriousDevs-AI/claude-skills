import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { OrbitSettings } from '@claude-orbit/shared';
import { DEFAULT_SETTINGS } from '@claude-orbit/shared';
import { themes } from '@claude-orbit/design-system';

interface SettingsState {
  settings: OrbitSettings;
  settingsOpen: boolean;
  setSettings: (partial: Partial<OrbitSettings>) => void;
  updateAppearance: (partial: Partial<OrbitSettings['appearance']>) => void;
  updateGeneral: (partial: Partial<OrbitSettings['general']>) => void;
  updateAgents: (partial: Partial<OrbitSettings['agents']>) => void;
  updateLogs: (partial: Partial<OrbitSettings['logs']>) => void;
  updateWorkspace: (partial: Partial<OrbitSettings['workspace']>) => void;
  updatePrivacy: (partial: Partial<OrbitSettings['privacy']>) => void;
  resetSettings: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  applyTheme: (themeId: string) => void;
}

function applyThemeToDOM(themeId: string): void {
  const tokens = themes[themeId];
  if (!tokens) return;
  const root = document.documentElement;
  root.style.setProperty('--co-bg', tokens.bg);
  root.style.setProperty('--co-surface', tokens.surface);
  root.style.setProperty('--co-surface-2', tokens.surfaceSecondary);
  root.style.setProperty('--co-border', tokens.border);
  root.style.setProperty('--co-text', tokens.textPrimary);
  root.style.setProperty('--co-text-2', tokens.textSecondary);
  root.style.setProperty('--co-text-muted', tokens.textMuted);
  root.style.setProperty('--co-accent', tokens.accent);
  root.style.setProperty('--co-info', tokens.info);
  root.style.setProperty('--co-warning', tokens.warning);
  root.style.setProperty('--co-error', tokens.error);
  root.style.setProperty('--co-success', tokens.success);
  root.style.setProperty('--co-terminal-bg', tokens.terminalBg);
  root.style.setProperty('--co-header-bg', tokens.headerBg);
  root.style.setProperty('--co-sidebar-bg', tokens.sidebarBg);
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: { ...DEFAULT_SETTINGS },
      settingsOpen: false,

      setSettings: (partial) =>
        set((state) => ({ settings: { ...state.settings, ...partial } })),

      updateAppearance: (partial) =>
        set((state) => ({
          settings: {
            ...state.settings,
            appearance: { ...state.settings.appearance, ...partial },
          },
        })),

      updateGeneral: (partial) =>
        set((state) => ({
          settings: {
            ...state.settings,
            general: { ...state.settings.general, ...partial },
          },
        })),

      updateAgents: (partial) =>
        set((state) => ({
          settings: {
            ...state.settings,
            agents: { ...state.settings.agents, ...partial },
          },
        })),

      updateLogs: (partial) =>
        set((state) => ({
          settings: {
            ...state.settings,
            logs: { ...state.settings.logs, ...partial },
          },
        })),

      updateWorkspace: (partial) =>
        set((state) => ({
          settings: {
            ...state.settings,
            workspace: { ...state.settings.workspace, ...partial },
          },
        })),

      updatePrivacy: (partial) =>
        set((state) => ({
          settings: {
            ...state.settings,
            privacy: { ...state.settings.privacy, ...partial },
          },
        })),

      resetSettings: () => {
        set({ settings: { ...DEFAULT_SETTINGS } });
        applyThemeToDOM(DEFAULT_SETTINGS.appearance.theme);
      },

      openSettings: () => set({ settingsOpen: true }),
      closeSettings: () => set({ settingsOpen: false }),

      applyTheme: (themeId: string) => {
        get().updateAppearance({ theme: themeId });
        applyThemeToDOM(themeId);
      },
    }),
    {
      name: 'claude-orbit-settings',
      partialize: (state) => ({ settings: state.settings }),
      onRehydrate: (_state) => {
        return (_rehydratedState) => {
          if (_rehydratedState?.settings?.appearance?.theme) {
            applyThemeToDOM(_rehydratedState.settings.appearance.theme);
          }
        };
      },
    }
  )
);
