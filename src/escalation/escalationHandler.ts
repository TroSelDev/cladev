import { EscalationRecord, EscalationSchema } from '../contracts/escalation.js';
import { buildHumanNotification, HumanNotificationPayload } from './humanNotifier.js';

export interface EscalationHandlerResult {
  notifications: HumanNotificationPayload[];
  nextPhase: 'paused_pending_human';
}

export function handleHumanEscalation(record: EscalationRecord): EscalationHandlerResult {
  const parsed = EscalationSchema.parse(record);
  return {
    notifications: buildHumanNotification(parsed),
    nextPhase: 'paused_pending_human',
  };
}
