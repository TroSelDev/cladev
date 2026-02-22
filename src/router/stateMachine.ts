import { PhaseState } from '../contracts/eventCatalog.js';

const ALLOWED_TRANSITIONS: Record<PhaseState, PhaseState[]> = {
  research_pending: ['research_in_progress', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  research_in_progress: ['research_completed', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  research_completed: ['prd_pending', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  prd_pending: ['prd_in_progress', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  prd_in_progress: ['prd_completed', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  prd_completed: ['tasks_pending', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  tasks_pending: ['tasks_in_progress', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  tasks_in_progress: ['tasks_completed', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  tasks_completed: ['implementation_pending', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  implementation_pending: ['implementation_in_progress', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  implementation_in_progress: ['implementation_completed', 'failed', 'paused', 'paused_pending_human', 'escalated_to_human'],
  implementation_completed: [],
  paused: ['research_in_progress', 'failed', 'escalated_to_human'],
  paused_pending_human: ['research_in_progress', 'failed', 'escalated_to_human'],
  failed: [],
  escalated_to_human: [],
};

const RESUME_TRANSITIONS: Record<'paused' | 'paused_pending_human', PhaseState> = {
  paused: 'research_in_progress',
  paused_pending_human: 'research_in_progress',
};

export function canTransition(from: PhaseState, to: PhaseState): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function transitionPhase(from: PhaseState, to: PhaseState): PhaseState {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid phase transition: ${from} -> ${to}`);
  }
  return to;
}

export function nextPhaseAfterCompletion(state: PhaseState): PhaseState {
  switch (state) {
    case 'research_completed':
      return 'prd_pending';
    case 'prd_completed':
      return 'tasks_pending';
    case 'tasks_completed':
      return 'implementation_pending';
    case 'implementation_completed':
      return 'implementation_completed';
    case 'paused':
    case 'paused_pending_human':
      return RESUME_TRANSITIONS[state];
    default:
      throw new Error(`No deterministic next phase for state: ${state}`);
  }
}
