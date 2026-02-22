import { describe, expect, it } from 'vitest';

import { RouterEventBus } from '../../src/router/eventBus.js';
import { dispatchEventToPhase } from '../../src/router/dispatcher.js';

describe('router dispatcher + event bus', () => {
  it('maps events to deterministic phase transitions', () => {
    expect(dispatchEventToPhase('research_complete')).toBe('prd_pending');
    expect(dispatchEventToPhase('tasks_complete')).toBe('implementation_pending');
  });

  it('publishes events to subscribers', () => {
    const bus = new RouterEventBus();
    let captured = '';

    bus.subscribe((event) => {
      captured = event.event;
    });

    bus.emit({
      event_id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      round: 1,
      phase: 'research_in_progress',
      actor: 'router',
      event: 'batch_started',
      risk_level: 'low',
      context_refs: ['docs/project-description.md'],
    });

    expect(captured).toBe('batch_started');
  });
});
