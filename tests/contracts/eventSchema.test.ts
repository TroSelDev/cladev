import { describe, expect, it } from 'vitest';

import { EventSchema } from '../../src/contracts/eventSchema.js';

describe('EventSchema', () => {
  it('accepts full valid payload', () => {
    const parsed = EventSchema.parse({
      event_id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      round: 1,
      phase: 'research_in_progress',
      actor: 'router',
      event: 'batch_started',
      risk_level: 'medium',
      context_refs: ['docs/project-description.md'],
      retry_count: 0,
      escalation_level: 0,
    });

    expect(parsed.event).toBe('batch_started');
  });

  it('rejects invalid phase enum', () => {
    expect(() =>
      EventSchema.parse({
        event_id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        round: 1,
        phase: 'invalid_phase',
        actor: 'router',
        event: 'batch_started',
        risk_level: 'medium',
        context_refs: ['docs/tasks.md'],
      }),
    ).toThrow();
  });
});
