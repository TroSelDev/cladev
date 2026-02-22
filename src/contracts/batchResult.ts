import { z } from 'zod';

export const TaskOutcomeSchema = z.object({
  task_id: z.string().regex(/^Task\s\d{3}$/),
  status: z.enum(['done', 'failed', 'blocked', 'interrupted']),
  commit_hash: z.string().regex(/^[0-9a-f]{7,40}$/i).nullable(),
  summary: z.string().min(1),
  risk_level: z.enum(['low', 'medium', 'high']),
  infosec_relevant: z.boolean(),
});

export const BatchResultSchema = z.object({
  batch_id: z.string().min(1),
  task_results: z.array(TaskOutcomeSchema).min(1),
  blocker: z
    .object({
      task_id: z.string().regex(/^Task\s\d{3}$/),
      reason: z.string().min(1),
      diff_context: z.string().min(1),
    })
    .nullable()
    .default(null),
  notes: z.string().default(''),
});

export type BatchResult = z.infer<typeof BatchResultSchema>;
