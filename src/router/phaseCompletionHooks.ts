import { RouterEventPayload } from '../contracts/eventSchema.js';

import { RouterEventBus } from './eventBus.js';

export function emitPhaseCompletion(
  phase: 'research' | 'prd' | 'tasks',
  eventBus: RouterEventBus,
  baseEvent: Omit<RouterEventPayload, 'event'>,
): void {
  const map = {
    research: 'research_complete',
    prd: 'prd_complete',
    tasks: 'tasks_complete',
  } as const;

  eventBus.emit({
    ...baseEvent,
    event: map[phase],
  });
}
