export type EvaluatorDecision = 'approve' | 'reject' | 'escalate';

export interface DecisionRoute {
  action: 'continue' | 'rework' | 'escalate';
  nextEscalationLevel: number;
}

export function routeEvaluatorDecision(
  decision: EvaluatorDecision,
  currentEscalationLevel = 0,
): DecisionRoute {
  switch (decision) {
    case 'approve':
      return { action: 'continue', nextEscalationLevel: currentEscalationLevel };
    case 'reject':
      return { action: 'rework', nextEscalationLevel: currentEscalationLevel };
    case 'escalate':
      return { action: 'escalate', nextEscalationLevel: currentEscalationLevel + 1 };
    default:
      throw new Error(`Unsupported evaluator decision: ${decision satisfies never}`);
  }
}
