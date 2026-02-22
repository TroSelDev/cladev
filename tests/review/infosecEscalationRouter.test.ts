import { describe, expect, it } from 'vitest';

import { routeInfosecEscalation } from '../../src/review/infosecEscalationRouter.js';

describe('infosec escalation router', () => {
  it('routes high findings to evaluator and critical to human', () => {
    expect(routeInfosecEscalation({
      decision: 'reject',
      summary: 'high issue',
      findings: [{ severity: 'high', category: 'auth', task_id: 'Task 001', recommendation: 'fix' }],
    })).toBe('evaluator');

    expect(routeInfosecEscalation({
      decision: 'reject',
      summary: 'critical issue',
      findings: [{ severity: 'critical', category: 'keys', task_id: 'Task 002', recommendation: 'rotate' }],
    })).toBe('human');
  });
});
