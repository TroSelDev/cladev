import { describe, expect, it } from 'vitest';

import { RejectionRetryTracker } from '../../src/review/rejectionRetryTracker.js';

describe('rejection retry tracker', () => {
  it('tracks retries and flags overflow', () => {
    const tracker = new RejectionRetryTracker(2);
    expect(tracker.increment('thread-a').exceeded).toBe(false);
    expect(tracker.increment('thread-a').exceeded).toBe(false);
    expect(tracker.increment('thread-a').exceeded).toBe(true);
  });
});
