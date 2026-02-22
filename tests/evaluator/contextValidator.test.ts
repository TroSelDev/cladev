import { describe, expect, it } from 'vitest';

import { validateTriggerContext } from '../../src/evaluator/contextValidator.js';

describe('trigger context validator', () => {
  it('reports missing required context entries', () => {
    const result = validateTriggerContext('prd_complete', ['docs/prd.md']);
    expect(result.valid).toBe(false);
    expect(result.missing.length).toBeGreaterThan(0);
  });

  it('accepts complete trigger context', () => {
    const result = validateTriggerContext('tasks_complete', ['docs/tasks.md', 'docs/prd.md']);
    expect(result.valid).toBe(true);
  });
});
