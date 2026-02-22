import { describe, expect, it } from 'vitest';

import { TaskRecord } from '../../src/contracts/taskSchema.js';
import { enforceFileWriteScope } from '../../src/guards/fileScopeEnforcer.js';

const task: TaskRecord = {
  id: 'Task 020',
  title: 'Scoped writes',
  status: 'pending',
  risk: 'medium',
  infosecRelevant: false,
  filesRead: ['src/a.ts'],
  filesWrite: ['src/a.ts', 'src/b.ts'],
  dependencies: [],
  acceptanceCriteria: ['Only scope writes'],
  batch: 2,
};

describe('file scope enforcer', () => {
  it('fails on unauthorized file modifications', () => {
    const result = enforceFileWriteScope(task, ['src/a.ts', 'src/c.ts']);
    expect(result.allowed).toBe(false);
    expect(result.unauthorized).toEqual(['src/c.ts']);
  });
});
