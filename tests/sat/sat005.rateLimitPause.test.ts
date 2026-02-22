import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { defaultPipelineConfig } from '../../src/config/schema.js';
import { estimateCapacity } from '../../src/rateLimit/capacityEstimator.js';
import { decideDispatchDeferral } from '../../src/rateLimit/deferPolicy.js';
import { createPauseArtifact } from '../../src/rateLimit/pauseHandler.js';
import { scheduleResume } from '../../src/rateLimit/resumeScheduler.js';
import { resumeFromProgress } from '../../src/recovery/resumeFromProgress.js';

describe('SAT-005 rate limit pause/resume', () => {
  it('pauses on low capacity and resumes from checkpoint', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-sat005-'));
    const progress = path.join(tmp, 'progress.md');
    fs.writeFileSync(progress, `# Pipeline Progress Ledger\n\n## Transition Log\n\n| Timestamp | Round | Phase | Action | Outcome | Notes |\n| --- | --- | --- | --- | --- | --- |\n| 2026-02-22T00:00:00Z | 4 | implementation_in_progress | coding | success | ok |\n\n## Interruptions\n\nNone.\n`);

    const logs = Array.from({ length: 40 }).map(() => ({
      timestamp: new Date().toISOString(),
      agent: 'evaluator',
      model: 'claude-opus-4.6',
      provider: 'anthropic' as const,
      input_tokens: 10,
      output_tokens: 2,
      duration_ms: 20,
      round: 1,
      task_id: null,
    }));

    const snapshot = estimateCapacity(defaultPipelineConfig, logs, 'claude-opus-4.6');
    const defer = decideDispatchDeferral(snapshot);
    expect(defer.deferred).toBe(true);

    const pausedPath = path.join(tmp, 'PAUSED.md');
    createPauseArtifact({
      phase: 'implementation_in_progress',
      batchOrTask: 'batch-9',
      resumeWindow: '2026-02-23T00:00:00Z',
      schedulerJobId: 'resume-1',
    }, pausedPath);

    const resumeJob = await scheduleResume(
      { createTask: async () => 'resume-1' },
      '2026-02-23T00:00:00Z',
      'round-4',
    );
    const checkpoint = resumeFromProgress(progress);

    expect(fs.existsSync(pausedPath)).toBe(true);
    expect(resumeJob.jobId).toBe('resume-1');
    expect(checkpoint.round).toBe(4);
  });
});
