import { describe, expect, it } from 'vitest';

import { TaskRecord } from '../../src/contracts/taskSchema.js';
import { handleInterruption } from '../../src/recovery/interruptionHandler.js';
import { runResumeIntegrityChecks } from '../../src/recovery/integrityChecks.js';
import { reconcileCommitsToTasks } from '../../src/recovery/resumeReconciliation.js';

const task = (id: string, status: TaskRecord['status']): TaskRecord => ({
  id,
  title: id,
  status,
  risk: 'medium',
  infosecRelevant: false,
  filesRead: ['a'],
  filesWrite: ['a'],
  dependencies: [],
  acceptanceCriteria: ['x'],
  batch: 1,
});

describe('SAT-006 crash and resume', () => {
  it('stashes interruption state and marks unfinished tasks interrupted', () => {
    const interruption = handleInterruption({
      run: (cmd) => {
        if (cmd.includes('status')) return ' M src/x.ts';
        return 'Saved working directory and index state WIP on main: stash@{1}';
      },
    });

    const reconciliation = reconcileCommitsToTasks([
      task('Task 001', 'done'),
      task('Task 002', 'in_progress'),
    ], ['abc1234', 'def0000']);

    const integrity = runResumeIntegrityChecks(
      { requiredDocs: ['meta/progress.md'] },
      {
        run: () => 'stash@{1}',
        exists: () => true,
      },
    );

    expect(interruption.stashRef).toBe('stash@{1}');
    expect(reconciliation.updatedTasks.find((t) => t.id === 'Task 002')?.status).toBe('interrupted');
    expect(integrity.ok).toBe(true);
  });
});
