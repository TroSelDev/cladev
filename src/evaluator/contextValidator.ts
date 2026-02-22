import { RouterEvent } from '../contracts/eventCatalog.js';

const REQUIRED_CONTEXT: Partial<Record<RouterEvent, string[]>> = {
  research_complete: ['research-output.md', 'project-description.md'],
  prd_complete: ['prd.md', 'research-output.md', 'project-description.md'],
  tasks_complete: ['tasks.md', 'prd.md'],
  coder_blocked: ['blocker description', 'relevant task', 'git diff'],
  reviewer_reject: ['review comments', 'affected tasks', 'code diff'],
  max_retries_reached: ['full escalation context'],
  risk_high: ['change proposal', 'rationale'],
};

export interface TriggerContextValidation {
  valid: boolean;
  missing: string[];
}

export function validateTriggerContext(event: RouterEvent, contextRefs: string[]): TriggerContextValidation {
  const required = REQUIRED_CONTEXT[event] ?? [];
  const missing = required.filter((requiredItem) =>
    !contextRefs.some((actual) => actual.toLowerCase().includes(requiredItem.toLowerCase())),
  );

  return {
    valid: missing.length === 0,
    missing,
  };
}
