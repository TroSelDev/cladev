import { describe, expect, it } from 'vitest';

import { parseTasksMarkdown } from '../../src/parsers/tasksParser.js';

const validTasks = `## Task 007: Add rate limit middleware

- Status: pending
- Risk: low
- Infosec-relevant: no
- Files (read): src/config.ts, src/index.ts
- Files (write): src/middleware/rateLimit.ts (new), src/index.ts (modify)
- Dependencies: Task 003, Task 005
- Acceptance criteria:
  - Middleware returns 429 for >100 req/min per IP
  - Configurable through config.ts
- Batch: 2
`;

describe('parseTasksMarkdown', () => {
  it('parses valid task markdown into schema-valid records', () => {
    const tasks = parseTasksMarkdown(validTasks);
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe('Task 007');
    expect(tasks[0].dependencies).toEqual(['Task 003', 'Task 005']);
  });

  it('fails on missing required fields', () => {
    const malformed = validTasks.replace('- Risk: low\n', '');
    expect(() => parseTasksMarkdown(malformed)).toThrow(/Missing field Risk/);
  });

  it('fails on invalid status enum', () => {
    const malformed = validTasks.replace('pending', 'not_real');
    expect(() => parseTasksMarkdown(malformed)).toThrow();
  });
});
