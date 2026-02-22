import { describe, expect, it } from 'vitest';

import { routeByRisk } from '../../src/risk/riskRouter.js';

describe('risk router', () => {
  it('routes low/medium/high risk correctly', () => {
    expect(routeByRisk('low')).toBe('auto_approve');
    expect(routeByRisk('medium')).toBe('evaluator_review');
    expect(routeByRisk('high')).toBe('human_escalation');
  });
});
