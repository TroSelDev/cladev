import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { formatCladevStatus, getCladevStatus } from '../../src/cladev/status.js';

describe('getCladevStatus', () => {
  it('reads progress and tracking summaries', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-status-'));
    fs.mkdirSync(path.join(tmp, 'meta'), { recursive: true });

    fs.writeFileSync(
      path.join(tmp, 'meta', 'progress.md'),
      `# Pipeline Progress Ledger\n\n## Transition Log\n\n| Timestamp | Round | Phase | Action | Outcome | Notes |\n| --- | --- | --- | --- | --- | --- |\n| 2026-02-22T21:00:00Z | 9 | implementation_completed | done | success | ok |\n\n## Interruptions\n\nNone.\n`,
    );

    fs.writeFileSync(
      path.join(tmp, 'ClaDev-Implementation-Tracking.md'),
      `# Track\n\n| Timestamp | Task IDs | Files | Verification | Commit | Summary |\n| --- | --- | --- | --- | --- | --- |\n| 2026-02-22T21:01:00Z | T001 | a | vitest | abc1234 | done |\n\n| Task | Status | Verified | Evidence |\n| --- | --- | --- | --- |\n| T001 - A | completed | yes | e |\n| T002 - B | pending | no | n/a |\n`,
    );

    const status = getCladevStatus(tmp);
    expect(status.currentPhase).toBe('implementation_completed');
    expect(status.latestRound).toBe(9);
    expect(status.completedTasks).toBe(1);
    expect(status.totalTasks).toBe(2);

    const formatted = formatCladevStatus(status);
    expect(formatted).toContain('ClaDev status');
    expect(formatted).toContain('Tasks complete: 1/2');
  });
});
