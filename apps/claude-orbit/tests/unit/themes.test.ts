import { describe, it, expect } from 'vitest';
import { themes } from '@claude-orbit/design-system';
import { modes } from '@claude-orbit/design-system';

describe('Themes', () => {
  it('provides orbit-dark theme', () => {
    expect(themes['orbit-dark']).toBeDefined();
    expect(themes['orbit-dark'].bg).toBe('#0B0E10');
  });

  it('provides light theme', () => {
    expect(themes['light']).toBeDefined();
  });

  it('provides high-contrast theme', () => {
    expect(themes['high-contrast']).toBeDefined();
    expect(themes['high-contrast'].bg).toBe('#000000');
  });

  it('provides hacker theme', () => {
    expect(themes['hacker']).toBeDefined();
  });

  it('all themes have required token keys', () => {
    const requiredKeys = ['bg', 'surface', 'surfaceSecondary', 'border', 'textPrimary', 'textSecondary', 'textMuted', 'accent', 'info', 'warning', 'error', 'success'];
    for (const [name, tokens] of Object.entries(themes)) {
      for (const key of requiredKeys) {
        expect(tokens).toHaveProperty(key);
      }
    }
  });
});

describe('Modes', () => {
  it('provides 6 mode presets', () => {
    expect(modes).toHaveLength(6);
  });

  it('each mode references a valid theme', () => {
    for (const mode of modes) {
      expect(themes[mode.theme]).toBeDefined();
    }
  });

  it('includes standard mode', () => {
    expect(modes.find((m) => m.id === 'standard')).toBeDefined();
  });

  it('includes minimal mode with inspector hidden', () => {
    const minimal = modes.find((m) => m.id === 'minimal');
    expect(minimal).toBeDefined();
    expect(minimal!.overrides.showInspector).toBe(false);
  });

  it('includes compact mode with smaller font', () => {
    const compact = modes.find((m) => m.id === 'compact');
    expect(compact).toBeDefined();
    expect(compact!.overrides.fontSize).toBe(12);
  });
});
