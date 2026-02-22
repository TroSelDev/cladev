import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { generateClaudeSummary } from '../../src/memory/claudeSummaryGenerator.js';

describe('claude summary generator', () => {
  it('renders template-complete CLAUDE summary', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-claude-summary-'));
    const out = path.join(tmp, 'CLAUDE.md');

    generateClaudeSummary({
      projectName: 'Demo',
      architecture: ['Node + TS'],
      structure: ['src/router'],
      completed: ['T001-T010'],
      knownIssues: ['none'],
      lessons: ['Always validate'],
    }, out);

    const content = fs.readFileSync(out, 'utf-8');
    expect(content).toContain('# Project Status - Demo');
    expect(content).toContain('## Architecture');
    expect(content).toContain('## Important lessons');
  });
});
