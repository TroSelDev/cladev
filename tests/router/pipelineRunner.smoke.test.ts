import { describe, expect, it, vi } from 'vitest';

import { RouterEventBus } from '../../src/router/eventBus.js';
import { runNonEvaluativePipeline } from '../../src/router/pipelineRunner.js';

describe('runNonEvaluativePipeline', () => {
  it('runs research -> prd -> tasks sequentially', async () => {
    const runResearch = vi.fn(async () => {});
    const runPrd = vi.fn(async () => {});
    const runTasks = vi.fn(async () => {});

    const phases = await runNonEvaluativePipeline({
      runResearch,
      runPrd,
      runTasks,
      eventBus: new RouterEventBus(),
    });

    expect(runResearch).toHaveBeenCalledTimes(1);
    expect(runPrd).toHaveBeenCalledTimes(1);
    expect(runTasks).toHaveBeenCalledTimes(1);
    expect(phases).toEqual(['prd_pending', 'tasks_pending', 'implementation_pending']);
  });
});
