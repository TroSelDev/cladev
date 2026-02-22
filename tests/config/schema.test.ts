import { describe, expect, it } from 'vitest';

import { defaultPipelineConfig, PipelineConfigSchema } from '../../src/config/schema.js';

describe('PipelineConfigSchema', () => {
  it('accepts baseline config', () => {
    expect(() => PipelineConfigSchema.parse(defaultPipelineConfig)).not.toThrow();
  });

  it('rejects invalid trigger names', () => {
    const invalid = {
      ...defaultPipelineConfig,
      triggers: { evaluator: ['not_a_trigger'] },
    };
    expect(() => PipelineConfigSchema.parse(invalid)).toThrow();
  });

  it('rejects invalid batch ranges', () => {
    const invalid = {
      ...defaultPipelineConfig,
      batching: {
        ...defaultPipelineConfig.batching,
        minTasksPerBatch: 6,
        maxTasksPerBatch: 5,
      },
    };
    expect(() => PipelineConfigSchema.parse(invalid)).toThrow(/maxTasksPerBatch/);
  });
});
