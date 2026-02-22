import { describe, expect, it } from 'vitest';

import { BatchResultSchema } from '../../src/contracts/batchResult.js';
import { EscalationSchema } from '../../src/contracts/escalation.js';
import { InfSecDecisionSchema } from '../../src/contracts/infosecDecision.js';
import { ReviewDecisionSchema } from '../../src/contracts/reviewDecision.js';

describe('structured contracts', () => {
  it('validates batch result', () => {
    const parsed = BatchResultSchema.parse({
      batch_id: 'batch-1',
      task_results: [
        {
          task_id: 'Task 001',
          status: 'done',
          commit_hash: 'abc1234',
          summary: 'completed',
          risk_level: 'low',
          infosec_relevant: false,
        },
      ],
      blocker: null,
      notes: '',
    });
    expect(parsed.task_results[0].status).toBe('done');
  });

  it('validates review and infosec schemas', () => {
    expect(() =>
      ReviewDecisionSchema.parse({
        decision: 'reject',
        rationale: 'missing tests',
        issues: [{ severity: 'high', task_id: 'Task 002', description: 'No tests' }],
      }),
    ).not.toThrow();

    expect(() =>
      InfSecDecisionSchema.parse({
        decision: 'escalate',
        summary: 'critical issue',
        findings: [{ severity: 'critical', category: 'auth', task_id: 'Task 004', recommendation: 'rotate secret' }],
      }),
    ).not.toThrow();
  });

  it('validates escalation schema', () => {
    const parsed = EscalationSchema.parse({
      escalation_id: crypto.randomUUID(),
      level: 2,
      reason: 'high risk',
      target: 'human',
      context_refs: ['docs/tasks.md'],
      requested_action: 'approve override',
      created_at: new Date().toISOString(),
    });
    expect(parsed.target).toBe('human');
  });
});
