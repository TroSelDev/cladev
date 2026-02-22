import { describe, expect, it } from 'vitest';

import { verifyCommitPerTask } from '../../src/execution/commitVerifier.js';

describe('verifyCommitPerTask', () => {
  it('validates one commit per completed task', () => {
    const outcome = verifyCommitPerTask({
      batch_id: 'batch-1',
      task_results: [
        {
          task_id: 'Task 001',
          status: 'done',
          commit_hash: 'abc1234',
          summary: 'ok',
          risk_level: 'low',
          infosec_relevant: false,
        },
      ],
      blocker: null,
      notes: '',
    });

    expect(outcome.valid).toBe(true);
  });

  it('invalidates missing commits', () => {
    const outcome = verifyCommitPerTask({
      batch_id: 'batch-1',
      task_results: [
        {
          task_id: 'Task 001',
          status: 'done',
          commit_hash: null,
          summary: 'ok',
          risk_level: 'low',
          infosec_relevant: false,
        },
      ],
      blocker: null,
      notes: '',
    });

    expect(outcome.valid).toBe(false);
  });
});
