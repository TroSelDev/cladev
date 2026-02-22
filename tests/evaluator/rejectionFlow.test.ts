import { describe, expect, it } from 'vitest';

import { buildRejectionFeedback } from '../../src/evaluator/rejectionFlow.js';

describe('rejection flow', () => {
  it('reopens the correct phase for rejected owner', () => {
    const feedback = buildRejectionFeedback('prd_architect', 'Clarify acceptance criteria');
    expect(feedback.reopenPhase).toBe('prd_in_progress');
    expect(feedback.feedback).toContain('Clarify');
  });
});
