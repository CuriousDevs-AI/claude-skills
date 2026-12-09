import { useState } from 'react';
import { X, Settings, Paintbrush, Layout, Bot, ScrollText, Monitor, Shield, Cog, RotateCw } from 'lucide-react';
import { useSettingsStore } from '../../stores/settings-store';
import { useAppStore } from '../../stores/app-store';
import { modes } from '@claude-orbit/design-system';
import clsx from 'clsx';

type SettingsTab = 'general' | 'appearance' | 'modes' | 'agents' | 'logs' | 'workspace' | 'privacy' | 'advanced';

const TABS: { id: SettingsTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'appearance', label: 'Appearance', icon: Paintbrush },
  { id: 'modes', label: 'Modes', icon: Layout },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'logs', label: 'Logs', icon: ScrollText },
  { id: 'workspace', label: 'Workspace', icon: Monitor },
  { id: 'privacy', label: 'Privacy', icon: Shield },
  { id: 'advanced', label: 'Advanced', icon: Cog },
];

export function SettingsDrawer() {
  const { settings, closeSettings, resetSettings, updateAppearance, updateGeneral, updateAgents, updateLogs, updateWorkspace, updatePrivacy, applyTheme } = useSettingsStore();
  const { claudeDetected, claudeVersion } = useAppStore();
  const [tab, setTab] = useState<SettingsTab>('general');

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/50" onClick={closeSettings} />
      <div
        className="ml-auto relative flex h-full w-[680px] max-w-full"
        style={{ background: 'var(--co-surface)', borderLeft: '1px solid var(--co-border)' }}
      >
        <div className="w-[180px] border-r flex flex-col py-3 shrink-0" style={{ borderColor: 'var(--co-border)', background: 'var(--co-bg)' }}>
          <div className="px-4 py-2 mb-2">
            <span className="text-sm font-semibold" style={{ color: 'var(--co-text)' }}>Settings</span>
          </div>
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={clsx('flex items-center gap-2 px-4 py-2 text-xs w-full text-left transition-colors')}
                style={{
                  color: tab === t.id ? 'var(--co-text)' : 'var(--co-text-2)',
                  background: tab === t.id ? 'var(--co-surface)' : undefined,
                }}
              >
                <Icon size={14} style={{ color: tab === t.id ? 'var(--co-accent)' : undefined }} />
                {t.label}
              </button>
            );
          })}
          <div className="mt-auto px-3 py-2 flex gap-2">
            <button className="orbit-btn text-[10px] flex-1" onClick={resetSettings}>
              <RotateCw size={10} />
              Reset
            </button>
            <button className="orbit-btn orbit-btn-primary text-[10px] flex-1" onClick={closeSettings}>
              Done
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <button className="absolute top-3 right-3 orbit-btn p-1.5" onClick={closeSettings}>
            <X size={14} />
          </button>

          {tab === 'general' && <GeneralSettings settings={settings} updateGeneral={updateGeneral} />}
          {tab === 'appearance' && <AppearanceSettings settings={settings} updateAppearance={updateAppearance} applyTheme={applyTheme} />}
          {tab === 'modes' && <ModesSettings applyTheme={applyTheme} updateAppearance={updateAppearance} updateWorkspace={updateWorkspace} currentTheme={settings.appearance.theme} />}
          {tab === 'agents' && <AgentsSettings settings={settings} updateAgents={updateAgents} />}
          {tab === 'logs' && <LogsSettings settings={settings} updateLogs={updateLogs} />}
          {tab === 'workspace' && <WorkspaceSettings settings={settings} updateWorkspace={updateWorkspace} />}
          {tab === 'privacy' && <PrivacySettings settings={settings} updatePrivacy={updatePrivacy} />}
          {tab === 'advanced' && <AdvancedSettings claudeDetected={claudeDetected} claudeVersion={claudeVersion} />}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--co-text)' }}>{children}</h3>;
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--co-border)' }}>
      <div>
        <div className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>{label}</div>
        {description && <div className="text-[10px] mt-0.5" style={{ color: 'var(--co-text-muted)' }}>{description}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (val: boolean) => void }) {
  return (
    <button
      className="relative w-9 h-5 transition-colors"
      style={{
        background: checked ? 'var(--co-accent)' : 'var(--co-border)',
        borderRadius: '10px',
      }}
      onClick={() => onChange(!checked)}
    >
      <span
        className="absolute top-0.5 w-4 h-4 bg-white transition-transform"
        style={{
          borderRadius: '50%',
          left: checked ? '18px' : '2px',
        }}
      />
    </button>
  );
}

function Select({ value, options, onChange }: { value: string; options: { value: string; label: string }[]; onChange: (val: string) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="orbit-input text-xs py-1 px-2"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

function GeneralSettings({ settings, updateGeneral }: { settings: any; updateGeneral: (p: any) => void }) {
  return (
    <div>
      <SectionTitle>General</SectionTitle>
      <SettingRow label="Auto-connect" description="Automatically connect to Claude Code on startup">
        <Toggle checked={settings.general.autoConnect} onChange={(v) => updateGeneral({ autoConnect: v })} />
      </SettingRow>
      <SettingRow label="Notifications" description="Show desktop notifications for events">
        <Toggle checked={settings.general.showNotifications} onChange={(v) => updateGeneral({ showNotifications: v })} />
      </SettingRow>
    </div>
  );
}

function AppearanceSettings({ settings, updateAppearance, applyTheme }: { settings: any; updateAppearance: (p: any) => void; applyTheme: (id: string) => void }) {
  return (
    <div>
      <SectionTitle>Appearance</SectionTitle>
      <SettingRow label="Theme">
        <Select
          value={settings.appearance.theme}
          options={[
            { value: 'orbit-dark', label: 'Orbit Dark' },
            { value: 'light', label: 'Light' },
            { value: 'high-contrast', label: 'High Contrast' },
            { value: 'hacker', label: 'Hacker' },
          ]}
          onChange={applyTheme}
        />
      </SettingRow>
      <SettingRow label="Accent Color">
        <input
          type="color"
          value={settings.appearance.accentColor}
          onChange={(e) => {
            updateAppearance({ accentColor: e.target.value });
            document.documentElement.style.setProperty('--co-accent', e.target.value);
          }}
          className="w-8 h-6 cursor-pointer border-none bg-transparent"
        />
      </SettingRow>
      <SettingRow label="Font Size">
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={10}
            max={18}
            value={settings.appearance.fontSize}
            onChange={(e) => updateAppearance({ fontSize: Number(e.target.value) })}
            className="w-24"
          />
          <span className="text-xs w-6 text-right" style={{ color: 'var(--co-text-2)' }}>{settings.appearance.fontSize}</span>
        </div>
      </SettingRow>
      <SettingRow label="UI Density">
        <Select
          value={settings.appearance.uiDensity}
          options={[
            { value: 'comfortable', label: 'Comfortable' },
            { value: 'compact', label: 'Compact' },
            { value: 'spacious', label: 'Spacious' },
          ]}
          onChange={(v) => updateAppearance({ uiDensity: v as any })}
        />
      </SettingRow>
      <SettingRow label="Border Radius" description="0 = square corners (default)">
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={12}
            value={settings.appearance.borderRadius}
            onChange={(e) => updateAppearance({ borderRadius: Number(e.target.value) })}
            className="w-24"
          />
          <span className="text-xs w-6 text-right" style={{ color: 'var(--co-text-2)' }}>{settings.appearance.borderRadius}px</span>
        </div>
      </SettingRow>
      <SettingRow label="Animations">
        <Toggle checked={settings.appearance.animations} onChange={(v) => updateAppearance({ animations: v })} />
      </SettingRow>
      <SettingRow label="Reduced Motion">
        <Toggle checked={settings.appearance.reducedMotion} onChange={(v) => updateAppearance({ reducedMotion: v })} />
      </SettingRow>
    </div>
  );
}

function ModesSettings({ applyTheme, updateAppearance, updateWorkspace, currentTheme }: {
  applyTheme: (id: string) => void;
  updateAppearance: (p: any) => void;
  updateWorkspace: (p: any) => void;
  currentTheme: string;
}) {
  const applyMode = (mode: typeof modes[0]) => {
    applyTheme(mode.theme);
    if (mode.overrides.fontSize) updateAppearance({ fontSize: mode.overrides.fontSize });
    if (mode.overrides.uiDensity) updateAppearance({ uiDensity: mode.overrides.uiDensity });
    if (mode.overrides.animations !== undefined) updateAppearance({ animations: mode.overrides.animations });
    if (mode.overrides.showInspector !== undefined) updateWorkspace({ showInspector: mode.overrides.showInspector });
    if (mode.overrides.sidebarWidth) updateWorkspace({ sidebarWidth: mode.overrides.sidebarWidth });
  };

  return (
    <div>
      <SectionTitle>Interface Modes</SectionTitle>
      <p className="text-xs mb-4" style={{ color: 'var(--co-text-muted)' }}>
        Modes change only the UI presentation. They do not affect the Claude model, session, permissions, or agent behavior.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {modes.map((mode) => {
          const active = currentTheme === mode.theme;
          return (
            <button
              key={mode.id}
              onClick={() => applyMode(mode)}
              className="orbit-panel p-4 text-left transition-colors"
              style={{
                borderColor: active ? 'var(--co-accent)' : undefined,
              }}
            >
              <div className="text-xs font-medium mb-1" style={{ color: 'var(--co-text)' }}>{mode.name}</div>
              <div className="text-[10px]" style={{ color: 'var(--co-text-muted)' }}>{mode.description}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AgentsSettings({ settings, updateAgents }: { settings: any; updateAgents: (p: any) => void }) {
  return (
    <div>
      <SectionTitle>Agents</SectionTitle>
      <SettingRow label="Card Layout">
        <Select
          value={settings.agents.layout}
          options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]}
          onChange={(v) => updateAgents({ layout: v })}
        />
      </SettingRow>
      <SettingRow label="Show Completed Agents">
        <Toggle checked={settings.agents.showCompleted} onChange={(v) => updateAgents({ showCompleted: v })} />
      </SettingRow>
      <SettingRow label="Group by Status">
        <Toggle checked={settings.agents.groupByStatus} onChange={(v) => updateAgents({ groupByStatus: v })} />
      </SettingRow>
    </div>
  );
}

function LogsSettings({ settings, updateLogs }: { settings: any; updateLogs: (p: any) => void }) {
  return (
    <div>
      <SectionTitle>Logs</SectionTitle>
      <SettingRow label="Timestamp Format">
        <Select
          value={settings.logs.timestampFormat}
          options={[{ value: '24h', label: '24-hour' }, { value: '12h', label: '12-hour' }]}
          onChange={(v) => updateLogs({ timestampFormat: v })}
        />
      </SettingRow>
      <SettingRow label="Auto-follow">
        <Toggle checked={settings.logs.autoFollow} onChange={(v) => updateLogs({ autoFollow: v })} />
      </SettingRow>
      <SettingRow label="Line Wrap">
        <Toggle checked={settings.logs.lineWrap} onChange={(v) => updateLogs({ lineWrap: v })} />
      </SettingRow>
      <SettingRow label="Max Events">
        <Select
          value={String(settings.logs.maxEvents)}
          options={[
            { value: '1000', label: '1,000' },
            { value: '5000', label: '5,000' },
            { value: '10000', label: '10,000' },
            { value: '50000', label: '50,000' },
          ]}
          onChange={(v) => updateLogs({ maxEvents: Number(v) })}
        />
      </SettingRow>
    </div>
  );
}

function WorkspaceSettings({ settings, updateWorkspace }: { settings: any; updateWorkspace: (p: any) => void }) {
  return (
    <div>
      <SectionTitle>Workspace</SectionTitle>
      <SettingRow label="Show Inspector">
        <Toggle checked={settings.workspace.showInspector} onChange={(v) => updateWorkspace({ showInspector: v })} />
      </SettingRow>
      <SettingRow label="Default Tab">
        <Select
          value={settings.workspace.defaultTab}
          options={[
            { value: 'chat', label: 'Chat' },
            { value: 'agents', label: 'Agents' },
            { value: 'activity', label: 'Activity' },
          ]}
          onChange={(v) => updateWorkspace({ defaultTab: v })}
        />
      </SettingRow>
    </div>
  );
}

function PrivacySettings({ settings, updatePrivacy }: { settings: any; updatePrivacy: (p: any) => void }) {
  return (
    <div>
      <SectionTitle>Privacy</SectionTitle>
      <SettingRow label="Redact Secrets" description="Automatically redact API keys, tokens, and credentials in logs">
        <Toggle checked={settings.privacy.redactSecrets} onChange={(v) => updatePrivacy({ redactSecrets: v })} />
      </SettingRow>
      <SettingRow label="Local-Only Storage" description="Keep all event data on this machine only">
        <Toggle checked={settings.privacy.localOnly} onChange={(v) => updatePrivacy({ localOnly: v })} />
      </SettingRow>
      <SettingRow label="Clear Activity Cache" description="Remove all locally stored events and logs">
        <button className="orbit-btn text-xs" style={{ color: 'var(--co-error)' }}>
          Clear Cache
        </button>
      </SettingRow>
    </div>
  );
}

function AdvancedSettings({ claudeDetected, claudeVersion }: { claudeDetected: boolean; claudeVersion: string }) {
  return (
    <div>
      <SectionTitle>Advanced</SectionTitle>
      <SettingRow label="Claude Code Status">
        <span className="text-xs" style={{ color: claudeDetected ? 'var(--co-success)' : 'var(--co-error)' }}>
          {claudeDetected ? `Connected (${claudeVersion})` : 'Not Detected'}
        </span>
      </SettingRow>
      <SettingRow label="Integration" description="Claude Code stream-json events via PTY">
        <span className="text-xs" style={{ color: 'var(--co-text-2)' }}>stream-json</span>
      </SettingRow>
      <SettingRow label="Event Sources">
        <span className="text-xs" style={{ color: 'var(--co-text-muted)' }}>PTY output, hooks</span>
      </SettingRow>
      <SettingRow label="Orbit Version">
        <span className="text-xs" style={{ color: 'var(--co-text-2)' }}>1.0.0</span>
      </SettingRow>
      <SettingRow label="Reset Configuration" description="Reset all Orbit settings to defaults">
        <button className="orbit-btn text-xs" style={{ color: 'var(--co-warning)' }}>
          Reset All
        </button>
      </SettingRow>
    </div>
  );
}
