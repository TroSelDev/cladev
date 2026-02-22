import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { ProgressLedger } from '../../src/logging/progressLedger.js';

describe('ProgressLedger', () => {
  it('appends and parses transition entries under stable headings', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-progress-'));
    const filePath = path.join(tmp, 'progress.md');
    const ledger = new ProgressLedger(filePath);

    ledger.append({
      timestamp: new Date().toISOString(),
      round: 2,
      phase: 'prd_in_progress',
      action: 'draft_prd',
      outcome: 'success',
      notes: 'Generated PRD draft',
    });

    const parsed = ledger.parseTransitions();
    expect(parsed.length).toBeGreaterThanOrEqual(1);

    const content = fs.readFileSync(filePath, 'utf-8');
    expect(content).toContain('## Transition Log');
    expect(content).toContain('## Interruptions');
  });
});
