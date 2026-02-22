import { describe, expect, it } from 'vitest';

import { assertReasoningTier, getAgentBinding } from '../../src/agents/registry.js';
import { defaultPipelineConfig } from '../../src/config/schema.js';

describe('agent registry', () => {
  it('resolves configured role binding', () => {
    const binding = getAgentBinding(defaultPipelineConfig, 'coder');
    expect(binding.model).toBe('gpt-5.3-codex');
    expect(binding.reasoningTier).toBe('medium');
  });

  it('blocks banned model patterns', () => {
    const config = {
      ...defaultPipelineConfig,
      roles: {
        ...defaultPipelineConfig.roles,
        coder: {
          ...defaultPipelineConfig.roles.coder,
          model: 'claude-haiku-4.5',
        },
      },
    };

    expect(() => getAgentBinding(config, 'coder')).toThrow(/banned/i);
  });

  it('enforces reasoning tier', () => {
    const binding = getAgentBinding(defaultPipelineConfig, 'debugger');
    expect(() => assertReasoningTier(binding, 'high')).toThrow(/mismatch/i);
  });
});
