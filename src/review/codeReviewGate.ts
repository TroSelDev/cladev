import { ReviewDecision, ReviewDecisionSchema } from '../contracts/reviewDecision.js';

export interface CodeReviewGateResult {
  approved: boolean;
  decision: ReviewDecision;
}

export async function runCodeReviewGate(
  reviewer: () => Promise<unknown>,
): Promise<CodeReviewGateResult> {
  const payload = await reviewer();
  const decision = ReviewDecisionSchema.parse(payload);
  return {
    approved: decision.decision === 'approve',
    decision,
  };
}
