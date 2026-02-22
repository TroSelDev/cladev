import { z } from 'zod';

export const AgentRoleSchema = z.enum([
  'daily_driver',
  'router',
  'evaluator',
  'researcher',
  'prd_architect',
  'task_architect',
  'coder',
  'code_reviewer',
  'infosec_reviewer',
  'debugger',
]);

export const ProviderSchema = z.enum(['anthropic', 'openai']);
export const ReasoningTierSchema = z.enum(['standard', 'medium', 'high', 'max']);

export const RoleBindingSchema = z.object({
  model: z.string().min(1),
  provider: ProviderSchema,
  reasoningTier: ReasoningTierSchema,
});

export const RoleMapSchema = z.record(AgentRoleSchema, RoleBindingSchema);

export const CapacityWindowSchema = z.object({
  model: z.string().min(1),
  windowHours: z.number().int().positive(),
  maxInvocations: z.number().int().positive(),
  bufferPercent: z.number().min(0).max(100),
});

export const TriggerEventSchema = z.enum([
  'research_complete',
  'prd_complete',
  'tasks_complete',
  'coder_blocked',
  'reviewer_reject',
  'max_retries_reached',
  'risk_high',
]);

export const PipelineConfigSchema = z.object({
  version: z.string().regex(/^v\d+$/),
  roles: RoleMapSchema,
  triggers: z.object({
    evaluator: z.array(TriggerEventSchema).min(1),
  }),
  escalation: z.object({
    coderRetryMax: z.number().int().nonnegative(),
    reviewerRejectRetryMax: z.number().int().nonnegative(),
    levelsBeforeHuman: z.number().int().nonnegative(),
    formatRetryMax: z.number().int().positive(),
  }),
  batching: z.object({
    minTasksPerBatch: z.number().int().positive(),
    maxTasksPerBatch: z.number().int().positive(),
    commitPerTask: z.boolean(),
    heartbeatIntervalSeconds: z.number().int().positive(),
  }).refine((value) => value.maxTasksPerBatch >= value.minTasksPerBatch, {
    message: 'maxTasksPerBatch must be >= minTasksPerBatch',
    path: ['maxTasksPerBatch'],
  }),
  rateLimits: z.object({
    windows: z.array(CapacityWindowSchema).min(1),
  }),
  validation: z.object({
    validateStructuredOutput: z.boolean(),
    validateProseDocuments: z.boolean(),
  }),
  lessons: z.object({
    maxActiveEntries: z.number().int().positive(),
    compressionCount: z.number().int().positive(),
    compressionModel: z.string().min(1),
  }),
  bannedModels: z.array(z.string().min(1)).min(1),
  rejectedDependencies: z.array(z.string().min(1)).default([]),
});

export type PipelineConfig = z.infer<typeof PipelineConfigSchema>;
export type AgentRole = z.infer<typeof AgentRoleSchema>;
export type ReasoningTier = z.infer<typeof ReasoningTierSchema>;

export const defaultPipelineConfig: PipelineConfig = {
  version: 'v1',
  roles: {
    daily_driver: {
      model: 'claude-sonnet-4.6',
      provider: 'anthropic',
      reasoningTier: 'standard',
    },
    router: {
      model: 'claude-sonnet-4.6',
      provider: 'anthropic',
      reasoningTier: 'standard',
    },
    evaluator: {
      model: 'claude-opus-4.6',
      provider: 'anthropic',
      reasoningTier: 'max',
    },
    researcher: {
      model: 'gpt-5.3-codex',
      provider: 'openai',
      reasoningTier: 'high',
    },
    prd_architect: {
      model: 'claude-opus-4.6',
      provider: 'anthropic',
      reasoningTier: 'max',
    },
    task_architect: {
      model: 'claude-sonnet-4.6',
      provider: 'anthropic',
      reasoningTier: 'max',
    },
    coder: {
      model: 'gpt-5.3-codex',
      provider: 'openai',
      reasoningTier: 'medium',
    },
    code_reviewer: {
      model: 'gpt-5.3-codex',
      provider: 'openai',
      reasoningTier: 'medium',
    },
    infosec_reviewer: {
      model: 'gpt-5.3-codex',
      provider: 'openai',
      reasoningTier: 'high',
    },
    debugger: {
      model: 'gpt-5.3-codex',
      provider: 'openai',
      reasoningTier: 'medium',
    },
  },
  triggers: {
    evaluator: [
      'research_complete',
      'prd_complete',
      'tasks_complete',
      'coder_blocked',
      'reviewer_reject',
      'max_retries_reached',
      'risk_high',
    ],
  },
  escalation: {
    coderRetryMax: 3,
    reviewerRejectRetryMax: 2,
    levelsBeforeHuman: 2,
    formatRetryMax: 3,
  },
  batching: {
    minTasksPerBatch: 3,
    maxTasksPerBatch: 5,
    commitPerTask: true,
    heartbeatIntervalSeconds: 300,
  },
  rateLimits: {
    windows: [
      {
        model: 'claude-opus-4.6',
        windowHours: 5,
        maxInvocations: 45,
        bufferPercent: 15,
      },
      {
        model: 'claude-sonnet-4.6',
        windowHours: 5,
        maxInvocations: 100,
        bufferPercent: 15,
      },
      {
        model: 'gpt-5.3-codex:high',
        windowHours: 3,
        maxInvocations: 30,
        bufferPercent: 15,
      },
      {
        model: 'gpt-5.3-codex:medium',
        windowHours: 3,
        maxInvocations: 80,
        bufferPercent: 15,
      },
    ],
  },
  validation: {
    validateStructuredOutput: true,
    validateProseDocuments: false,
  },
  lessons: {
    maxActiveEntries: 50,
    compressionCount: 30,
    compressionModel: 'claude-sonnet-4.6',
  },
  bannedModels: ['claude-haiku-*'],
  rejectedDependencies: ['langchain', 'autogen', 'crewai'],
};
