import { describe, expect, it } from 'vitest';

import { canScheduleJob } from '../../src/scheduler/concurrencyPolicy.js';

describe('concurrency policy', () => {
  it('blocks parallel codex jobs with same reasoning tier', () => {
    const allowed = canScheduleJob(
      [{ id: '1', agent: 'coder', reasoningTier: 'high', model: 'gpt-5.3-codex' }],
      { id: '2', agent: 'infosec_reviewer', reasoningTier: 'high', model: 'gpt-5.3-codex' },
    );

    expect(allowed).toBe(false);
  });

  it('allows mixed-tier codex overlap', () => {
    const allowed = canScheduleJob(
      [{ id: '1', agent: 'coder', reasoningTier: 'high', model: 'gpt-5.3-codex' }],
      { id: '2', agent: 'debugger', reasoningTier: 'medium', model: 'gpt-5.3-codex' },
    );

    expect(allowed).toBe(true);
  });
});
