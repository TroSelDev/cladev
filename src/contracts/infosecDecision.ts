import { z } from 'zod';

export const InfSecFindingSchema = z.object({
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  category: z.string().min(1),
  task_id: z.string().regex(/^Task\s\d{3}$/),
  recommendation: z.string().min(1),
});

export const InfSecDecisionSchema = z.object({
  decision: z.enum(['approve', 'reject', 'escalate']),
  summary: z.string().min(1),
  findings: z.array(InfSecFindingSchema),
});

export type InfSecDecision = z.infer<typeof InfSecDecisionSchema>;
