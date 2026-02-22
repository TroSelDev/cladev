import { z } from 'zod';

export const TaskStatusSchema = z.enum([
  'pending',
  'in_progress',
  'done',
  'failed',
  'blocked',
  'interrupted',
]);

export const TaskRiskSchema = z.enum(['low', 'medium', 'high']);

export const TaskSchema = z.object({
  id: z.string().regex(/^Task\s\d{3}$/),
  title: z.string().min(1),
  status: TaskStatusSchema,
  risk: TaskRiskSchema,
  infosecRelevant: z.boolean(),
  filesRead: z.array(z.string().min(1)),
  filesWrite: z.array(z.string().min(1)).min(1),
  dependencies: z.array(z.string().regex(/^Task\s\d{3}$/)),
  acceptanceCriteria: z.array(z.string().min(1)).min(1),
  batch: z.number().int().positive(),
});

export const TaskListSchema = z.array(TaskSchema);

export type TaskRecord = z.infer<typeof TaskSchema>;
