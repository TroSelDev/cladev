import { describe, expect, it } from 'vitest';

import { runDebugLoop } from '../../src/execution/debugLoop.js';

describe('runDebugLoop', () => {
  it('stops when remediation succeeds', async () => {
    const result = await runDebugLoop(async (attempt) => ({
      success: attempt === 2,
      summary: `attempt ${attempt}`,
    }), 3);

    expect(result.success).toBe(true);
    expect(result.attempts).toHaveLength(2);
    expect(result.escalated).toBe(false);
  });

  it('escalates after max retries', async () => {
    const result = await runDebugLoop(async () => ({ success: false, summary: 'nope' }), 3);
    expect(result.success).toBe(false);
    expect(result.escalated).toBe(true);
  });
});
