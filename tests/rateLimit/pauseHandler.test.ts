import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { createPauseArtifact } from '../../src/rateLimit/pauseHandler.js';

describe('pause handler', () => {
  it('writes PAUSED.md template with scheduler metadata', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-pause-'));
    const pausedPath = path.join(tmp, 'PAUSED.md');

    createPauseArtifact(
      {
        phase: 'implementation_in_progress',
        batchOrTask: 'batch-3',
        resumeWindow: '2026-02-23T00:00:00Z',
        schedulerJobId: 'job-123',
      },
      pausedPath,
    );

    const content = fs.readFileSync(pausedPath, 'utf-8');
    expect(content).toContain('# Pipeline Paused');
    expect(content).toContain('job-123');
  });
});
