import { describe, expect, it } from 'vitest';

import { parseCoderResultWithRetries } from '../../src/execution/coderResultHandler.js';

describe('parseCoderResultWithRetries', () => {
  it('retries malformed responses and succeeds with valid payload', async () => {
    let calls = 0;
    const result = await parseCoderResultWithRetries(async () => {
      calls += 1;
      if (calls < 3) return { bad: true };
      return {
        batch_id: 'batch-1',
        task_results: [
          {
            task_id: 'Task 001',
            status: 'done',
            commit_hash: 'abc1234',
            summary: 'done',
            risk_level: 'low',
            infosec_relevant: false,
          },
        ],
        blocker: null,
        notes: '',
      };
    }, 3);

    expect(calls).toBe(3);
    expect(result.retries).toBe(2);
  });

  it('throws on third malformed output', async () => {
    await expect(parseCoderResultWithRetries(async () => ({ nope: true }), 3)).rejects.toThrow(/after 3 attempts/);
  });
});
