import { describe, expect, it } from 'vitest';

import { defaultPipelineConfig } from '../../src/config/schema.js';
import { assertEvaluatorTrigger, isEvaluatorTrigger } from '../../src/evaluator/triggerRegistry.js';

describe('trigger registry', () => {
  it('allows configured evaluator triggers', () => {
    expect(isEvaluatorTrigger(defaultPipelineConfig, 'research_complete')).toBe(true);
  });

  it('rejects non-trigger events', () => {
    expect(() => assertEvaluatorTrigger(defaultPipelineConfig, 'batch_started')).toThrow(/not an allowed evaluator trigger/);
  });
});
