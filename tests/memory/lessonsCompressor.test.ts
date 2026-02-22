import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { compressLessons } from '../../src/memory/lessonsCompressor.js';

describe('lessons compressor', () => {
  it('compresses oldest lessons when threshold exceeded', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-lessons-compress-'));
    const lessonsPath = path.join(tmp, 'lessons.md');

    const lessons = Array.from({ length: 55 }).map((_, idx) => `- [2026-01-01T00:00:00Z] (Task ${idx}) lesson ${idx}`);
    fs.writeFileSync(lessonsPath, `# Lessons\n\n## Active\n\n${lessons.join('\n')}\n`);

    const result = compressLessons(lessonsPath, 50, 30);
    expect(result.compressed).toBe(true);
    expect(result.activeCount).toBe(25);

    const content = fs.readFileSync(lessonsPath, 'utf-8');
    expect(content).toContain('## Compressed Summary');
  });
});
