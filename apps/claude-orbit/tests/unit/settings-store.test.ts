import { describe, it, expect, beforeEach } from 'vitest';
import { DEFAULT_SETTINGS } from '@claude-orbit/shared';

describe('Settings defaults', () => {
  it('has orbit-dark as default theme', () => {
    expect(DEFAULT_SETTINGS.appearance.theme).toBe('orbit-dark');
  });

  it('has zero border radius by default', () => {
    expect(DEFAULT_SETTINGS.appearance.borderRadius).toBe(0);
  });

  it('has animations enabled by default', () => {
    expect(DEFAULT_SETTINGS.appearance.animations).toBe(true);
  });

  it('has secret redaction enabled', () => {
    expect(DEFAULT_SETTINGS.privacy.redactSecrets).toBe(true);
  });

  it('has local-only storage enabled', () => {
    expect(DEFAULT_SETTINGS.privacy.localOnly).toBe(true);
  });

  it('has auto-follow enabled for logs', () => {
    expect(DEFAULT_SETTINGS.logs.autoFollow).toBe(true);
  });

  it('has 24h timestamp format', () => {
    expect(DEFAULT_SETTINGS.logs.timestampFormat).toBe('24h');
  });

  it('has 10000 max events', () => {
    expect(DEFAULT_SETTINGS.logs.maxEvents).toBe(10000);
  });

  it('has inspector visible by default', () => {
    expect(DEFAULT_SETTINGS.workspace.showInspector).toBe(true);
  });

  it('has grid layout for agents', () => {
    expect(DEFAULT_SETTINGS.agents.layout).toBe('grid');
  });
});
