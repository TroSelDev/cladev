import { describe, expect, it } from 'vitest';

import { handleHumanEscalation } from '../../src/escalation/escalationHandler.js';
import { routeByRisk } from '../../src/risk/riskRouter.js';

describe('SAT-007 high-risk escalation', () => {
  it('forces human escalation and pauses auto-continuation', () => {
    const route = routeByRisk('high');
    const escalation = handleHumanEscalation({
      escalation_id: crypto.randomUUID(),
      level: 2,
      reason: 'high-risk migration',
      target: 'human',
      context_refs: ['docs/tasks.md'],
      requested_action: 'approve plan',
      created_at: new Date().toISOString(),
    });

    expect(route).toBe('human_escalation');
    expect(escalation.nextPhase).toBe('paused_pending_human');
  });
});
