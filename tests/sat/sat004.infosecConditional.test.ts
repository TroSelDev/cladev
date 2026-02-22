import { describe, expect, it } from 'vitest';

import { TaskRecord } from '../../src/contracts/taskSchema.js';
import { runInfosecGate } from '../../src/review/infosecGate.js';

const mkTask = (id: string, infosecRelevant: boolean): TaskRecord => ({
  id,
  title: id,
  status: 'pending',
  risk: 'low',
  infosecRelevant,
  filesRead: ['a'],
  filesWrite: ['a'],
  dependencies: [],
  acceptanceCriteria: ['x'],
  batch: 1,
});

describe('SAT-004 infosec conditional execution', () => {
  it('runs infosec only for tagged batches', async () => {
    const skipped = await runInfosecGate([mkTask('Task 1', false)], async () => ({
      decision: 'approve',
      summary: 'n/a',
      findings: [],
    }));

    const executed = await runInfosecGate([mkTask('Task 2', true)], async () => ({
      decision: 'approve',
      summary: 'ok',
      findings: [],
    }));

    expect(skipped.skipped).toBe(true);
    expect(executed.skipped).toBe(false);
  });
});
