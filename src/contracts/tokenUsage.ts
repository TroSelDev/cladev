import { z } from 'zod';

export const TokenUsageSchema = z.object({
  timestamp: z.string().datetime(),
  agent: z.string().min(1),
  model: z.string().min(1),
  provider: z.enum(['anthropic', 'openai']),
  input_tokens: z.number().int().nonnegative(),
  output_tokens: z.number().int().nonnegative(),
  duration_ms: z.number().int().nonnegative(),
  round: z.number().int().nonnegative(),
  task_id: z.string().nullable(),
});

export type TokenUsage = z.infer<typeof TokenUsageSchema>;
