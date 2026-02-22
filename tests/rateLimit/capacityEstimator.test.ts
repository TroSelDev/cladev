import { describe, expect, it } from 'vitest';

import { defaultPipelineConfig } from '../../src/config/schema.js';
import { estimateCapacity } from '../../src/rateLimit/capacityEstimator.js';

describe('capacity estimator', () => {
  it('marks insufficient capacity when usage exceeds buffered window', () => {
    const logs = Array.from({ length: 40 }).map(() => ({
      timestamp: new Date().toISOString(),
      agent: 'evaluator',
      model: 'claude-opus-4.6',
      provider: 'anthropic' as const,
      input_tokens: 100,
      output_tokens: 20,
      duration_ms: 1000,
      round: 1,
      task_id: null,
    }));

    const snapshot = estimateCapacity(defaultPipelineConfig, logs, 'claude-opus-4.6');
    expect(snapshot.sufficient).toBe(false);
  });

  it('reports remaining capacity when usage is low', () => {
    const snapshot = estimateCapacity(defaultPipelineConfig, [], 'claude-opus-4.6');
    expect(snapshot.sufficient).toBe(true);
    expect(snapshot.remaining).toBeGreaterThan(0);
  });
});
