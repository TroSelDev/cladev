import { describe, expect, it } from 'vitest';

import { TaskRecord } from '../../src/contracts/taskSchema.js';
import { runInfosecGate } from '../../src/review/infosecGate.js';

const task = (id: string, infosecRelevant: boolean): TaskRecord => ({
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

describe('infosec gate', () => {
  it('skips infosec review when batch has no tagged tasks', async () => {
    const result = await runInfosecGate([task('Task 001', false)], async () => {
      throw new Error('should not run');
    });

    expect(result.skipped).toBe(true);
    expect(result.decision).toBeNull();
  });

  it('runs and validates infosec reviewer for tagged tasks', async () => {
    const result = await runInfosecGate([task('Task 002', true)], async () => ({
      decision: 'approve',
      summary: 'no findings',
      findings: [],
    }));

    expect(result.skipped).toBe(false);
    expect(result.decision?.decision).toBe('approve');
  });
});
