import { describe, expect, it } from 'vitest';

import { scheduleResume } from '../../src/rateLimit/resumeScheduler.js';

describe('resume scheduler', () => {
  it('creates resume job and returns id + eta', async () => {
    const job = await scheduleResume(
      {
        createTask: async (_prompt, _when) => 'task-eta-1',
      },
      '2026-02-23T00:00:00Z',
      'round-12',
    );

    expect(job).toEqual({ jobId: 'task-eta-1', eta: '2026-02-23T00:00:00Z' });
  });
});
