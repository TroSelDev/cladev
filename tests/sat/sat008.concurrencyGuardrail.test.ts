import { describe, expect, it } from 'vitest';

import { canScheduleJob } from '../../src/scheduler/concurrencyPolicy.js';

describe('SAT-008 concurrency guardrail', () => {
  it('blocks same-tier codex parallel execution', () => {
    const allowed = canScheduleJob(
      [{ id: 'a', agent: 'coder', reasoningTier: 'high', model: 'gpt-5.3-codex' }],
      { id: 'b', agent: 'researcher', reasoningTier: 'high', model: 'gpt-5.3-codex' },
    );

    expect(allowed).toBe(false);
  });
});
