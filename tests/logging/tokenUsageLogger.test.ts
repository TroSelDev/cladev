import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { TokenUsageLogger } from '../../src/logging/tokenUsageLogger.js';

describe('TokenUsageLogger', () => {
  it('appends and reads JSONL token records', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-token-log-'));
    const logPath = path.join(tmp, 'token-usage.jsonl');
    const logger = new TokenUsageLogger({ logPath });

    logger.append({
      timestamp: new Date().toISOString(),
      agent: 'evaluator',
      model: 'claude-opus-4.6',
      provider: 'anthropic',
      input_tokens: 120,
      output_tokens: 55,
      duration_ms: 890,
      round: 2,
      task_id: null,
    });

    const records = logger.readAll();
    expect(records).toHaveLength(1);
    expect(records[0].agent).toBe('evaluator');
  });
});
