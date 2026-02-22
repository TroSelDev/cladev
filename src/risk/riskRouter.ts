import { RiskLevel } from './riskClassifier.js';

export type RiskRoute = 'auto_approve' | 'evaluator_review' | 'human_escalation';

export function routeByRisk(level: RiskLevel): RiskRoute {
  switch (level) {
    case 'low':
      return 'auto_approve';
    case 'medium':
      return 'evaluator_review';
    case 'high':
      return 'human_escalation';
    default:
      throw new Error(`Unsupported risk level: ${level satisfies never}`);
  }
}
