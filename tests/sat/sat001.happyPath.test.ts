import { describe, expect, it, vi } from 'vitest';

import { parseCoderResultWithRetries } from '../../src/execution/coderResultHandler.js';
import { runTestGate } from '../../src/execution/testGate.js';
import { runCodeReviewGate } from '../../src/review/codeReviewGate.js';
import { runInfosecGate } from '../../src/review/infosecGate.js';
import { RouterEventBus } from '../../src/router/eventBus.js';
import { runNonEvaluativePipeline } from '../../src/router/pipelineRunner.js';

describe('SAT-001 happy path', () => {
  it('runs pipeline stages and implementation gates end-to-end', async () => {
    const phases = await runNonEvaluativePipeline({
      runResearch: vi.fn(async () => {}),
      runPrd: vi.fn(async () => {}),
      runTasks: vi.fn(async () => {}),
      eventBus: new RouterEventBus(),
    });

    const batchResult = await parseCoderResultWithRetries(async () => ({
      batch_id: 'batch-1',
      task_results: [
        {
          task_id: 'Task 100',
          status: 'done',
          commit_hash: 'abc1234',
          summary: 'implemented',
          risk_level: 'low',
          infosec_relevant: false,
        },
      ],
      blocker: null,
      notes: '',
    }));

    const testGate = runTestGate('node -e "process.exit(0)"');
    const review = await runCodeReviewGate(async () => ({
      decision: 'approve',
      rationale: 'looks good',
      issues: [],
    }));
    const infosec = await runInfosecGate([], async () => ({
      decision: 'approve',
      summary: 'n/a',
      findings: [],
    }));

    expect(phases).toEqual(['prd_pending', 'tasks_pending', 'implementation_pending']);
    expect(batchResult.result.task_results[0].status).toBe('done');
    expect(testGate.passed).toBe(true);
    expect(review.approved).toBe(true);
    expect(infosec.skipped).toBe(true);
  });
});
