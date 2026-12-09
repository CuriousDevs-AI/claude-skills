const SECRET_PATTERNS = [
  /(?:api[_-]?key|token|secret|password|credential|auth)[\s]*[=:]\s*["']?([^\s"',}{]+)/gi,
  /(?:sk-|pk_|rk_|tfk_|ghp_|gho_|github_pat_|xoxb-|xoxp-|Bearer\s+)[A-Za-z0-9_\-/.+=]+/g,
  /-----BEGIN\s+(?:RSA\s+)?PRIVATE\s+KEY-----[\s\S]*?-----END\s+(?:RSA\s+)?PRIVATE\s+KEY-----/g,
];

export class SecretRedactor {
  private enabled: boolean;

  constructor(enabled = true) {
    this.enabled = enabled;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  redact(text: string): string {
    if (!this.enabled) return text;
    let result = text;
    for (const pattern of SECRET_PATTERNS) {
      result = result.replace(pattern, (match) => {
        const prefix = match.slice(0, Math.min(6, Math.floor(match.length / 3)));
        return `${prefix}${'*'.repeat(Math.min(20, match.length - prefix.length))}`;
      });
    }
    return result;
  }

  redactObject(obj: unknown): unknown {
    if (!this.enabled) return obj;
    if (typeof obj === 'string') return this.redact(obj);
    if (Array.isArray(obj)) return obj.map(item => this.redactObject(item));
    if (obj && typeof obj === 'object') {
      const result: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj)) {
        result[key] = this.redactObject(value);
      }
      return result;
    }
    return obj;
  }
}
