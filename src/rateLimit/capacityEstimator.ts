import { PipelineConfig } from '../config/schema.js';
import { TokenUsage } from '../contracts/tokenUsage.js';

export interface CapacitySnapshot {
  model: string;
  used: number;
  limit: number;
  remaining: number;
  sufficient: boolean;
}

export function estimateCapacity(config: PipelineConfig, tokenLogs: TokenUsage[], model: string): CapacitySnapshot {
  const window = config.rateLimits.windows.find((candidate) => candidate.model === model);
  if (!window) {
    throw new Error(`No rate-limit window configured for model: ${model}`);
  }

  const now = Date.now();
  const windowMs = window.windowHours * 60 * 60 * 1000;
  const recentCount = tokenLogs.filter((entry) => {
    if (entry.model !== model) return false;
    const ts = new Date(entry.timestamp).getTime();
    return now - ts <= windowMs;
  }).length;

  const effectiveLimit = Math.floor(window.maxInvocations * (1 - window.bufferPercent / 100));
  const remaining = Math.max(0, effectiveLimit - recentCount);

  return {
    model,
    used: recentCount,
    limit: effectiveLimit,
    remaining,
    sufficient: remaining > 0,
  };
}
