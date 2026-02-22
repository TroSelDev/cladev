export interface RejectionFeedback {
  owner: 'researcher' | 'prd_architect' | 'task_architect' | 'coder';
  reopenPhase: 'research_in_progress' | 'prd_in_progress' | 'tasks_in_progress' | 'implementation_in_progress';
  feedback: string;
}

export function buildRejectionFeedback(owner: RejectionFeedback['owner'], feedback: string): RejectionFeedback {
  const reopenPhaseMap: Record<RejectionFeedback['owner'], RejectionFeedback['reopenPhase']> = {
    researcher: 'research_in_progress',
    prd_architect: 'prd_in_progress',
    task_architect: 'tasks_in_progress',
    coder: 'implementation_in_progress',
  };

  return {
    owner,
    reopenPhase: reopenPhaseMap[owner],
    feedback,
  };
}
