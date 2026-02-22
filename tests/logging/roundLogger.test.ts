import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { writeRoundLog } from '../../src/logging/roundLogger.js';
import { RoundTracker } from '../../src/router/roundTracker.js';

describe('round tracking and logging', () => {
  it('increments rounds and writes artifacts', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-round-'));
    const tracker = new RoundTracker(path.join(tmp, 'state.json'));

    const round1 = tracker.next();
    const round2 = tracker.next();

    expect(round1).toBe(1);
    expect(round2).toBe(2);

    const filePath = writeRoundLog({
      round: round2,
      trigger_event: 'tasks_complete',
      phase: 'implementation_pending',
      agents: ['router'],
      decision: 'continue',
      outputs: { ok: true },
      validation: { structured: true, errors: [] },
      schema_version: 'v1',
      timestamp: new Date().toISOString(),
    }, tmp);

    expect(fs.existsSync(filePath)).toBe(true);
  });
});
