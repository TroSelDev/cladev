import { describe, expect, it } from 'vitest';

import { runCodeReviewGate } from '../../src/review/codeReviewGate.js';

describe('code review gate', () => {
  it('returns approved=false on reject decisions', async () => {
    const result = await runCodeReviewGate(async () => ({
      decision: 'reject',
      rationale: 'missing edge cases',
      issues: [{ severity: 'medium', task_id: 'Task 011', description: 'Add edge test' }],
    }));

    expect(result.approved).toBe(false);
  });
});
