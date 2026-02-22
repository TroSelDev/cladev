import { InfSecDecision } from '../contracts/infosecDecision.js';

export type InfosecEscalationTarget = 'none' | 'evaluator' | 'human';

export function routeInfosecEscalation(decision: InfSecDecision): InfosecEscalationTarget {
  const severities = decision.findings.map((finding) => finding.severity);
  if (severities.includes('critical')) return 'human';
  if (severities.includes('high')) return 'evaluator';
  return 'none';
}
