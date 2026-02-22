import { describe, expect, it } from 'vitest';

import { TaskRecord } from '../../src/contracts/taskSchema.js';
import { reconcileCommitsToTasks } from '../../src/recovery/resumeReconciliation.js';

const task = (id: string, status: TaskRecord['status']): TaskRecord => ({
  id,
  title: id,
  status,
  risk: 'low',
  infosecRelevant: false,
  filesRead: ['a'],
  filesWrite: ['a'],
  dependencies: [],
  acceptanceCriteria: ['x'],
  batch: 1,
});

describe('resume reconciliation', () => {
  it('marks unfinished tasks interrupted on mismatch', () => {
    const result = reconcileCommitsToTasks([
      task('Task 001', 'done'),
      task('Task 002', 'pending'),
    ], ['abc1234', 'def5678']);

    expect(result.mismatched).toBe(true);
    expect(result.updatedTasks.find((entry) => entry.id === 'Task 002')?.status).toBe('interrupted');
  });
});
