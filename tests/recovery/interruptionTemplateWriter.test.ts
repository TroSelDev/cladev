import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { writeInterruptionTemplate } from '../../src/recovery/interruptionTemplateWriter.js';

describe('interruption template writer', () => {
  it('writes standardized interrupted batch section', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-interrupt-template-'));
    const progress = path.join(tmp, 'progress.md');

    writeInterruptionTemplate(
      progress,
      '4',
      [
        { taskId: '001', status: 'committed', detail: 'abc1234' },
        { taskId: '002', status: 'interrupted', detail: 'stash@{0}' },
      ],
      'Apply stash diff for Task 002',
    );

    const content = fs.readFileSync(progress, 'utf-8');
    expect(content).toContain('## Batch 4 - INTERRUPTED');
    expect(content).toContain('stash@{0}');
  });
});
