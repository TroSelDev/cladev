import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { runBatchCompletionHooks } from '../../src/router/batchCompletionHooks.js';

describe('batch completion hooks', () => {
  it('updates lessons and CLAUDE summary at batch completion', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-batch-hooks-'));
    const prevCwd = process.cwd();
    process.chdir(tmp);

    fs.mkdirSync(path.join(tmp, 'meta'), { recursive: true });

    runBatchCompletionHooks({
      batchId: 'batch-7',
      completedTasks: ['Task 030', 'Task 031'],
      newLessons: ['Keep phase transitions deterministic'],
      knownIssues: ['none'],
    });

    expect(fs.existsSync(path.join(tmp, 'meta', 'lessons.md'))).toBe(true);
    expect(fs.existsSync(path.join(tmp, 'meta', 'CLAUDE.md'))).toBe(true);

    process.chdir(prevCwd);
  });
});
