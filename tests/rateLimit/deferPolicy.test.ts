import { describe, expect, it } from 'vitest';

import { decideDispatchDeferral } from '../../src/rateLimit/deferPolicy.js';

describe('defer policy', () => {
  it('defers when capacity is insufficient', () => {
    const decision = decideDispatchDeferral({
      model: 'claude-opus-4.6',
      used: 40,
      limit: 38,
      remaining: 0,
      sufficient: false,
    });

    expect(decision.deferred).toBe(true);
    expect(decision.reason).toBe('insufficient_capacity');
  });
});
