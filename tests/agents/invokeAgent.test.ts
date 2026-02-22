import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { invokeAgent } from '../../src/agents/invokeAgent.js';
import { TokenUsageLogger } from '../../src/logging/tokenUsageLogger.js';

describe('invokeAgent', () => {
  it('writes one token usage record per invocation', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-invoke-'));
    const logger = new TokenUsageLogger({ logPath: path.join(tmp, 'usage.jsonl') });

    const result = await invokeAgent({
      agent: 'coder',
      model: 'gpt-5.3-codex',
      provider: 'openai',
      round: 4,
      taskId: 'Task 001',
      tokenLogger: logger,
      invoke: async () => ({ result: 'ok', inputTokens: 33, outputTokens: 44 }),
    });

    expect(result).toBe('ok');
    expect(logger.readAll()).toHaveLength(1);
  });

  it('still logs on invocation failure', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-invoke-fail-'));
    const logger = new TokenUsageLogger({ logPath: path.join(tmp, 'usage.jsonl') });

    await expect(
      invokeAgent({
        agent: 'coder',
        model: 'gpt-5.3-codex',
        provider: 'openai',
        round: 4,
        tokenLogger: logger,
        invoke: async () => {
          throw new Error('boom');
        },
      }),
    ).rejects.toThrow('boom');

    expect(logger.readAll()).toHaveLength(1);
  });
});
