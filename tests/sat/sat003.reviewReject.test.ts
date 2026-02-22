import { describe, expect, it } from 'vitest';

import { buildRejectionFeedback } from '../../src/evaluator/rejectionFlow.js';
import { RejectionRetryTracker } from '../../src/review/rejectionRetryTracker.js';

describe('SAT-003 reviewer rejection recovery', () => {
  it('increments rejection thread and returns corrective reroute', () => {
    const tracker = new RejectionRetryTracker(2);
    tracker.increment('thread-1');
    const retry = tracker.increment('thread-1');
    const feedback = buildRejectionFeedback('coder', 'fix failing tests');

    expect(retry.exceeded).toBe(false);
    expect(feedback.reopenPhase).toBe('implementation_in_progress');
  });
});
