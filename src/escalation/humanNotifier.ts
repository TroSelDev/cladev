import { EscalationRecord } from '../contracts/escalation.js';

export interface HumanNotificationPayload {
  channel: 'daily_driver' | 'telegram';
  message: string;
  contextRefs: string[];
  escalationId: string;
}

export function buildHumanNotification(record: EscalationRecord): HumanNotificationPayload[] {
  const message = `Escalation ${record.escalation_id}: ${record.reason}. Action: ${record.requested_action}`;

  return [
    {
      channel: 'daily_driver',
      message,
      contextRefs: record.context_refs,
      escalationId: record.escalation_id,
    },
    {
      channel: 'telegram',
      message,
      contextRefs: record.context_refs,
      escalationId: record.escalation_id,
    },
  ];
}
