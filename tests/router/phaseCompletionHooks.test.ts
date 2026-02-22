import { describe, expect, it } from 'vitest';

import { RouterEventBus } from '../../src/router/eventBus.js';
import { emitPhaseCompletion } from '../../src/router/phaseCompletionHooks.js';

describe('phase completion hooks', () => {
  it('emits completion triggers for research/prd/tasks', () => {
    const bus = new RouterEventBus();
    const emitted: string[] = [];

    bus.subscribe((event) => emitted.push(event.event));

    const base = {
      event_id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      round: 2,
      phase: 'research_in_progress' as const,
      actor: 'router',
      risk_level: 'low' as const,
      context_refs: ['docs/project-description.md'],
    };

    emitPhaseCompletion('research', bus, base);
    emitPhaseCompletion('prd', bus, { ...base, phase: 'prd_in_progress' });
    emitPhaseCompletion('tasks', bus, { ...base, phase: 'tasks_in_progress' });

    expect(emitted).toEqual(['research_complete', 'prd_complete', 'tasks_complete']);
  });
});
