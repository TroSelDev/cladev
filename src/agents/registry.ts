import { AgentRole, PipelineConfig, ReasoningTier } from '../config/schema.js';

export interface AgentBinding {
  role: AgentRole;
  model: string;
  provider: 'anthropic' | 'openai';
  reasoningTier: ReasoningTier;
}

function wildcardToRegex(pattern: string): RegExp {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped.replace(/\*/g, '.*')}$`);
}

function isBannedModel(model: string, bannedPatterns: string[]): boolean {
  return bannedPatterns.some((pattern) => wildcardToRegex(pattern).test(model));
}

export function getAgentBinding(config: PipelineConfig, role: AgentRole): AgentBinding {
  const binding = config.roles[role];
  if (!binding) {
    throw new Error(`Unknown role binding: ${role}`);
  }
  if (isBannedModel(binding.model, config.bannedModels)) {
    throw new Error(`Model ${binding.model} is banned by policy`);
  }

  return {
    role,
    model: binding.model,
    provider: binding.provider,
    reasoningTier: binding.reasoningTier,
  };
}

export function assertReasoningTier(binding: AgentBinding, expectedTier: ReasoningTier): void {
  if (binding.reasoningTier !== expectedTier) {
    throw new Error(
      `Reasoning tier mismatch for ${binding.role}: expected ${expectedTier}, got ${binding.reasoningTier}`,
    );
  }
}
