import { z } from 'zod';

export const EscalationSchema = z.object({
  escalation_id: z.string().uuid(),
  level: z.number().int().nonnegative(),
  reason: z.string().min(1),
  target: z.enum(['evaluator', 'human']),
  context_refs: z.array(z.string().min(1)).min(1),
  requested_action: z.string().min(1),
  created_at: z.string().datetime(),
});

export type EscalationRecord = z.infer<typeof EscalationSchema>;
