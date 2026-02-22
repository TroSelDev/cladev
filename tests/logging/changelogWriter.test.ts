import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { writeDocChangelog } from '../../src/logging/changelogWriter.js';

describe('writeDocChangelog', () => {
  it('is idempotent for same revision hash', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-changelog-'));

    const args = {
      docName: 'prd' as const,
      round: 4,
      title: 'Update PRD sections',
      change: 'Added risk policy',
      reason: 'Evaluator rejection',
      approvedBy: 'Evaluator' as const,
      affectedTasks: 'Task 010',
      revisionHash: 'sha256:abc',
    };

    const first = writeDocChangelog(args, tmp);
    const second = writeDocChangelog(args, tmp);

    expect(first).toBe(second);
    const content = fs.readFileSync(first, 'utf-8');
    expect(content.match(/revision:sha256:abc/g)?.length).toBe(1);
  });
});
