import { describe, expect, it } from 'vitest';

import { ensureRiskMetadata } from '../../src/risk/riskClassifier.js';

describe('risk classifier', () => {
  it('requires risk level and rationale', () => {
    expect(() => ensureRiskMetadata({ level: 'high' })).toThrow(/rationale/);
    const metadata = ensureRiskMetadata({ level: 'low', rationale: 'safe refactor' });
    expect(metadata.level).toBe('low');
  });
});
