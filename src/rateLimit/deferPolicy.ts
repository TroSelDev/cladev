import { CapacitySnapshot } from './capacityEstimator.js';

export interface DeferDecision {
  deferred: boolean;
  reason: string | null;
  snapshot: CapacitySnapshot;
}

export function decideDispatchDeferral(snapshot: CapacitySnapshot): DeferDecision {
  if (snapshot.sufficient) {
    return {
      deferred: false,
      reason: null,
      snapshot,
    };
  }

  return {
    deferred: true,
    reason: 'insufficient_capacity',
    snapshot,
  };
}
