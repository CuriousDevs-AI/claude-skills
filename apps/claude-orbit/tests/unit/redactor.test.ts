import { describe, it, expect } from 'vitest';
import { SecretRedactor } from '@claude-orbit/event-adapter';

describe('SecretRedactor', () => {
  const redactor = new SecretRedactor(true);

  it('redacts API key patterns', () => {
    const input = 'api_key = sk-abc123def456ghi789';
    const result = redactor.redact(input);
    expect(result).not.toContain('sk-abc123def456ghi789');
    expect(result).toContain('***');
  });

  it('redacts Bearer tokens', () => {
    const input = 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.test';
    const result = redactor.redact(input);
    expect(result).not.toContain('eyJhbGciOiJIUzI1NiJ9.test');
  });

  it('redacts GitHub tokens', () => {
    const input = 'token: ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
    const result = redactor.redact(input);
    expect(result).not.toContain('ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx');
  });

  it('preserves non-secret text', () => {
    const input = 'Hello world, this is normal text';
    expect(redactor.redact(input)).toBe(input);
  });

  it('can be disabled', () => {
    const disabledRedactor = new SecretRedactor(false);
    const input = 'api_key = sk-secret123';
    expect(disabledRedactor.redact(input)).toBe(input);
  });

  it('can toggle enabled state', () => {
    const r = new SecretRedactor(true);
    const input = 'api_key = sk-secret123';
    expect(r.redact(input)).not.toBe(input);
    r.setEnabled(false);
    expect(r.redact(input)).toBe(input);
  });

  it('redacts secrets in objects', () => {
    const obj = { key: 'api_key = sk-test123', normal: 'hello' };
    const result = redactor.redactObject(obj) as Record<string, string>;
    expect(result.normal).toBe('hello');
    expect(result.key).not.toContain('sk-test123');
  });

  it('handles nested arrays', () => {
    const arr = ['api_key = sk-test', ['password = secret']];
    const result = redactor.redactObject(arr);
    expect(result).toBeDefined();
  });
});
