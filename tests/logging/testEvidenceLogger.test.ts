import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { assertTestEvidencePresent, persistTestEvidence } from '../../src/logging/testEvidenceLogger.js';
import { writeRoundLog } from '../../src/logging/roundLogger.js';

describe('test evidence logger', () => {
  it('persists evidence and enforces approval precondition', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-test-evidence-'));
    const progressPath = path.join(tmp, 'progress.md');
    fs.writeFileSync(progressPath, '# Pipeline Progress Ledger\n\n## Transition Log\n\n| Timestamp | Round | Phase | Action | Outcome | Notes |\n| --- | --- | --- | --- | --- | --- |\n\n## Interruptions\n\nNone.\n');

    const roundPath = writeRoundLog({
      round: 1,
      trigger_event: 'batch_started',
      phase: 'implementation_in_progress',
      agents: ['coder'],
      decision: 'running',
      outputs: {},
      validation: { structured: true, errors: [] },
      schema_version: 'v1',
      timestamp: new Date().toISOString(),
    }, tmp);

    persistTestEvidence(1, { passed: 12, failed: 0, errors: 0, status: 'pass' }, tmp, progressPath);
    expect(() => assertTestEvidencePresent(roundPath)).not.toThrow();

    const progress = fs.readFileSync(progressPath, 'utf-8');
    expect(progress).toContain('test_evidence');
  });

  it('fails approval check without evidence', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-test-evidence-empty-'));
    const roundPath = writeRoundLog({
      round: 2,
      trigger_event: 'batch_started',
      phase: 'implementation_in_progress',
      agents: ['coder'],
      decision: 'running',
      outputs: {},
      validation: { structured: true, errors: [] },
      schema_version: 'v1',
      timestamp: new Date().toISOString(),
    }, tmp);

    expect(() => assertTestEvidencePresent(roundPath)).toThrow(/without test evidence/);
  });
});
