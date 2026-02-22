export const PHASE_STATES = [
  'research_pending',
  'research_in_progress',
  'research_completed',
  'prd_pending',
  'prd_in_progress',
  'prd_completed',
  'tasks_pending',
  'tasks_in_progress',
  'tasks_completed',
  'implementation_pending',
  'implementation_in_progress',
  'implementation_completed',
  'paused',
  'paused_pending_human',
  'failed',
  'escalated_to_human',
] as const;

export const TASK_STATES = [
  'pending',
  'in_progress',
  'done',
  'failed',
  'blocked',
  'interrupted',
] as const;

export const ROUTER_EVENTS = [
  'project_description_approved',
  'research_complete',
  'research_rejected',
  'prd_complete',
  'prd_rejected',
  'tasks_complete',
  'tasks_rejected',
  'batch_started',
  'coder_blocked',
  'test_failed',
  'debug_retry',
  'reviewer_reject',
  'infosec_reject',
  'batch_approved',
  'max_retries_reached',
  'risk_high',
  'rate_limit_pause',
  'resume_scheduled',
  'resume_started',
  'crash_detected',
  'recovery_complete',
  'pipeline_complete',
] as const;

export type PhaseState = (typeof PHASE_STATES)[number];
export type TaskState = (typeof TASK_STATES)[number];
export type RouterEvent = (typeof ROUTER_EVENTS)[number];
