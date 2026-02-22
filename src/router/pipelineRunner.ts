import { RouterEventBus } from './eventBus.js';
import { dispatchEventToPhase } from './dispatcher.js';

export interface PipelineRunnerDeps {
  runResearch: () => Promise<void>;
  runPrd: () => Promise<void>;
  runTasks: () => Promise<void>;
  eventBus: RouterEventBus;
}

export async function runNonEvaluativePipeline(deps: PipelineRunnerDeps): Promise<string[]> {
  const phasesVisited: string[] = [];

  await deps.runResearch();
  phasesVisited.push(dispatchEventToPhase('research_complete'));

  await deps.runPrd();
  phasesVisited.push(dispatchEventToPhase('prd_complete'));

  await deps.runTasks();
  phasesVisited.push(dispatchEventToPhase('tasks_complete'));

  return phasesVisited;
}
