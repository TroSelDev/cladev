import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { appendLesson } from '../../src/memory/lessonsLogger.js';

describe('lessons logger', () => {
  it('appends lessons without mutating previous entries', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-lessons-log-'));
    const lessonsPath = path.join(tmp, 'lessons.md');

    appendLesson({ timestamp: new Date().toISOString(), source: 'Task 001', lesson: 'Prefer deterministic transitions' }, lessonsPath);
    appendLesson({ timestamp: new Date().toISOString(), source: 'Task 002', lesson: 'Validate schemas early' }, lessonsPath);

    const content = fs.readFileSync(lessonsPath, 'utf-8');
    expect(content.match(/^- \[/gm)?.length).toBe(2);
  });
});
