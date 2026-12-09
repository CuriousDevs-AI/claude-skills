export interface ModePreset {
  id: string;
  name: string;
  description: string;
  theme: string;
  overrides: {
    fontSize?: number;
    uiDensity?: 'comfortable' | 'compact' | 'spacious';
    showInspector?: boolean;
    sidebarWidth?: number;
    animations?: boolean;
  };
}

export const modes: ModePreset[] = [
  {
    id: 'standard',
    name: 'Standard',
    description: 'Clean and familiar interface',
    theme: 'orbit-dark',
    overrides: { uiDensity: 'comfortable', showInspector: true },
  },
  {
    id: 'orbit-dark',
    name: 'Orbit Dark',
    description: 'Professional dark engineering interface',
    theme: 'orbit-dark',
    overrides: { uiDensity: 'comfortable', showInspector: true },
  },
  {
    id: 'high-contrast',
    name: 'High Contrast',
    description: 'Maximum readability',
    theme: 'high-contrast',
    overrides: { fontSize: 14, uiDensity: 'comfortable', animations: false },
  },
  {
    id: 'compact',
    name: 'Compact',
    description: 'Information-dense developer workspace',
    theme: 'orbit-dark',
    overrides: { fontSize: 12, uiDensity: 'compact', sidebarWidth: 180 },
  },
  {
    id: 'hacker',
    name: 'Hacker',
    description: 'Subtle cyber-inspired appearance',
    theme: 'hacker',
    overrides: { uiDensity: 'comfortable', showInspector: true },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Conversation-focused interface',
    theme: 'orbit-dark',
    overrides: { showInspector: false, sidebarWidth: 56 },
  },
];
