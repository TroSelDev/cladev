import { describe, expect, it } from 'vitest';

import { redactSensitiveData } from '../../src/logging/redaction.js';

describe('redaction', () => {
  it('redacts known secret patterns', () => {
    const input = 'ANTHROPIC_API_KEY=secret sk-1234567890abcdef';
    const output = redactSensitiveData(input);
    expect(output).not.toContain('secret');
    expect(output).not.toContain('sk-123');
    expect(output).toContain('[REDACTED]');
  });
});
