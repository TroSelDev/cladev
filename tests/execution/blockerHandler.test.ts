import { describe, expect, it } from 'vitest';

import { handleBlocker } from '../../src/execution/blockerHandler.js';
import { RouterEventBus } from '../../src/router/eventBus.js';

describe('handleBlocker', () => {
  it('emits coder_blocked event and signals suspension', () => {
    const bus = new RouterEventBus();
    const events: string[] = [];

    bus.subscribe((event) => {
      events.push(event.event);
    });

    const blocked = handleBlocker(
      {
        batch_id: 'batch-1',
        task_results: [
          {
            task_id: 'Task 001',
            status: 'blocked',
            commit_hash: null,
            summary: 'blocked',
            risk_level: 'high',
            infosec_relevant: true,
          },
        ],
        blocker: {
          task_id: 'Task 001',
          reason: 'missing context',
          diff_context: 'git diff -- src/a.ts',
        },
        notes: '',
      },
      bus,
      {
        event_id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        round: 8,
        phase: 'implementation_in_progress',
        actor: 'coder',
        risk_level: 'high',
        context_refs: ['docs/tasks.md'],
      },
    );

    expect(blocked).toBe(true);
    expect(events).toContain('coder_blocked');
  });
});
