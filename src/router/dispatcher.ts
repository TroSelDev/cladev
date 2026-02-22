import { RouterEvent } from '../contracts/eventCatalog.js';

import { nextPhaseAfterCompletion } from './stateMachine.js';

const ROUTES: Partial<Record<RouterEvent, string>> = {
  project_description_approved: 'research_pending',
  research_complete: 'research_completed',
  prd_complete: 'prd_completed',
  tasks_complete: 'tasks_completed',
  batch_started: 'implementation_in_progress',
  batch_approved: 'implementation_completed',
  rate_limit_pause: 'paused',
  max_retries_reached: 'failed',
  risk_high: 'escalated_to_human',
};

export function dispatchEventToPhase(event: RouterEvent): string {
  const target = ROUTES[event];
  if (!target) {
    throw new Error(`No deterministic route configured for event: ${event}`);
  }

  if (target.endsWith('_completed')) {
    return nextPhaseAfterCompletion(target as Parameters<typeof nextPhaseAfterCompletion>[0]);
  }

  return target;
}
