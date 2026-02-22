import { TaskRecord } from '../contracts/taskSchema.js';
import { InfSecDecision, InfSecDecisionSchema } from '../contracts/infosecDecision.js';

export interface InfosecGateResult {
  skipped: boolean;
  decision: InfSecDecision | null;
}

export async function runInfosecGate(
  tasks: TaskRecord[],
  reviewer: () => Promise<unknown>,
): Promise<InfosecGateResult> {
  const hasInfosecTaggedTask = tasks.some((task) => task.infosecRelevant);
  if (!hasInfosecTaggedTask) {
    return { skipped: true, decision: null };
  }

  const payload = await reviewer();
  return {
    skipped: false,
    decision: InfSecDecisionSchema.parse(payload),
  };
}
