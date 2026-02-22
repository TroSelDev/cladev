import { describe, expect, it } from 'vitest';

import { canTransition, nextPhaseAfterCompletion, transitionPhase } from '../../src/router/stateMachine.js';

describe('phase state machine', () => {
  it('allows deterministic forward transitions', () => {
    expect(canTransition('research_pending', 'research_in_progress')).toBe(true);
    expect(transitionPhase('research_in_progress', 'research_completed')).toBe('research_completed');
  });

  it('rejects invalid transitions', () => {
    expect(() => transitionPhase('research_pending', 'tasks_pending')).toThrow(/Invalid/);
  });

  it('computes deterministic next phase from completed states', () => {
    expect(nextPhaseAfterCompletion('research_completed')).toBe('prd_pending');
    expect(nextPhaseAfterCompletion('tasks_completed')).toBe('implementation_pending');
  });
});
