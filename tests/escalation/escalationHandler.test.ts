import { describe, expect, it } from 'vitest';

import { handleHumanEscalation } from '../../src/escalation/escalationHandler.js';

describe('escalation handler', () => {
  it('builds daily driver + telegram payloads and pauses pipeline', () => {
    const result = handleHumanEscalation({
      escalation_id: crypto.randomUUID(),
      level: 2,
      reason: 'high risk changes',
      target: 'human',
      context_refs: ['docs/tasks.md'],
      requested_action: 'approve before continue',
      created_at: new Date().toISOString(),
    });

    expect(result.nextPhase).toBe('paused_pending_human');
    expect(result.notifications.map((n) => n.channel).sort()).toEqual(['daily_driver', 'telegram']);
  });
});
