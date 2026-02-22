import { describe, expect, it } from 'vitest';

import { TaskRecord } from '../../src/contracts/taskSchema.js';
import { planBatches } from '../../src/scheduler/batchPlanner.js';

const makeTask = (id: string, batch: number): TaskRecord => ({
  id,
  title: id,
  status: 'pending',
  risk: 'low',
  infosecRelevant: false,
  filesRead: ['a'],
  filesWrite: ['a'],
  dependencies: [],
  acceptanceCriteria: ['x'],
  batch,
});

describe('batch planner', () => {
  it('creates batch metadata and flags policy overrides', () => {
    const batches = planBatches([
      makeTask('Task 001', 1),
      makeTask('Task 002', 1),
      makeTask('Task 003', 1),
      makeTask('Task 004', 2),
    ]);

    expect(batches).toHaveLength(2);
    expect(batches[0].overrideReason).toBeNull();
    expect(batches[1].overrideReason).toContain('outside policy');
  });
});
