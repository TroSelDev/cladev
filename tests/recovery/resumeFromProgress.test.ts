import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { resumeFromProgress } from '../../src/recovery/resumeFromProgress.js';

describe('resume from progress', () => {
  it('loads latest checkpoint from progress ledger', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-resume-'));
    const progress = path.join(tmp, 'progress.md');

    fs.writeFileSync(progress, `# Pipeline Progress Ledger

## Transition Log

| Timestamp | Round | Phase | Action | Outcome | Notes |
| --- | --- | --- | --- | --- | --- |
| 2026-02-22T00:00:00Z | 1 | research_in_progress | run_research | success | ok |
| 2026-02-22T00:01:00Z | 2 | prd_in_progress | run_prd | success | ok |

## Interruptions

None.
`);

    const checkpoint = resumeFromProgress(progress);
    expect(checkpoint.round).toBe(2);
    expect(checkpoint.phase).toBe('prd_in_progress');
  });
});
