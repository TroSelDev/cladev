import { describe, expect, it } from 'vitest';

import { TaskRecord } from '../../src/contracts/taskSchema.js';
import { detectDependencyCycle, getReadyTasks, toDependencyOrder } from '../../src/scheduler/taskScheduler.js';

const task = (id: string, deps: string[] = [], status: TaskRecord['status'] = 'pending'): TaskRecord => ({
  id,
  title: id,
  status,
  risk: 'low',
  infosecRelevant: false,
  filesRead: ['a'],
  filesWrite: ['a'],
  dependencies: deps,
  acceptanceCriteria: ['x'],
  batch: 1,
});

describe('task scheduler', () => {
  it('detects dependency cycles', () => {
    const tasks = [
      task('Task 001', ['Task 002']),
      task('Task 002', ['Task 001']),
    ];

    expect(detectDependencyCycle(tasks)).not.toBeNull();
  });

  it('returns dependency-safe order', () => {
    const tasks = [
      task('Task 002', ['Task 001']),
      task('Task 001', []),
      task('Task 003', ['Task 002']),
    ];

    const ordered = toDependencyOrder(tasks);
    expect(ordered.map((item) => item.id)).toEqual(['Task 001', 'Task 002', 'Task 003']);
  });

  it('returns ready tasks only after dependencies are done', () => {
    const tasks = [
      task('Task 001', [], 'done'),
      task('Task 002', ['Task 001'], 'pending'),
      task('Task 003', ['Task 004'], 'pending'),
    ];

    const ready = getReadyTasks(tasks);
    expect(ready.map((item) => item.id)).toEqual(['Task 002']);
  });
});
