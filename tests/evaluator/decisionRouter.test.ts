import { describe, expect, it } from 'vitest';

import { routeEvaluatorDecision } from '../../src/evaluator/decisionRouter.js';

describe('evaluator decision router', () => {
  it('maps approve/reject/escalate to deterministic actions', () => {
    expect(routeEvaluatorDecision('approve').action).toBe('continue');
    expect(routeEvaluatorDecision('reject').action).toBe('rework');
    expect(routeEvaluatorDecision('escalate', 1)).toEqual({ action: 'escalate', nextEscalationLevel: 2 });
  });
});
