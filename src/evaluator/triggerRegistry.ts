import { PipelineConfig } from '../config/schema.js';
import { RouterEvent } from '../contracts/eventCatalog.js';

export function isEvaluatorTrigger(config: PipelineConfig, event: RouterEvent): boolean {
  return config.triggers.evaluator.includes(event as Parameters<typeof config.triggers.evaluator.includes>[0]);
}

export function assertEvaluatorTrigger(config: PipelineConfig, event: RouterEvent): void {
  if (!isEvaluatorTrigger(config, event)) {
    throw new Error(`Event ${event} is not an allowed evaluator trigger`);
  }
}
