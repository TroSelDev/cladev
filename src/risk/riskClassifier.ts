export type RiskLevel = 'low' | 'medium' | 'high';

export interface RiskMetadata {
  level: RiskLevel;
  rationale: string;
}

export function ensureRiskMetadata(metadata: Partial<RiskMetadata>): RiskMetadata {
  if (!metadata.level) {
    throw new Error('Risk level is required');
  }
  if (!metadata.rationale || !metadata.rationale.trim()) {
    throw new Error('Risk rationale is required');
  }

  return {
    level: metadata.level,
    rationale: metadata.rationale,
  };
}
