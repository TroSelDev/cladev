import { BatchResult } from '../contracts/batchResult.js';
import { RouterEventPayload } from '../contracts/eventSchema.js';
import { RouterEventBus } from '../router/eventBus.js';

export function handleBlocker(batchResult: BatchResult, eventBus: RouterEventBus, baseEvent: Omit<RouterEventPayload, 'event'>): boolean {
  if (!batchResult.blocker) return false;

  eventBus.emit({
    ...baseEvent,
    event: 'coder_blocked',
    decision: 'escalate',
    context_refs: [...baseEvent.context_refs, batchResult.blocker.diff_context],
  });

  return true;
}
