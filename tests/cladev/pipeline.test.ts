import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { runCladevPipeline } from '../../src/cladev/pipeline.js';

describe('runCladevPipeline', () => {
  it('generates core artifacts on trigger request', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-trigger-'));
    const prevCwd = process.cwd();
    process.chdir(tmp);

    const result = await runCladevPipeline({
      request: 'Set up triggerable agentic pipeline artifacts',
      initiatedBy: 'main',
      runSat: false,
      skipBootstrap: true,
    });

    expect(result.ok).toBe(true);
    expect(result.generatedFiles.some((file) => file.endsWith('docs/project-description.md'))).toBe(true);
    expect(fs.existsSync(path.join(tmp, 'docs', 'tasks.md'))).toBe(true);
    expect(fs.existsSync(path.join(tmp, 'logs', 'round-001.json'))).toBe(true);

    process.chdir(prevCwd);
  });
});
