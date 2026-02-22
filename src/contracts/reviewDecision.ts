import { z } from 'zod';

export const ReviewIssueSchema = z.object({
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  task_id: z.string().regex(/^Task\s\d{3}$/),
  description: z.string().min(1),
});

export const ReviewDecisionSchema = z.object({
  decision: z.enum(['approve', 'reject', 'escalate']),
  rationale: z.string().min(1),
  issues: z.array(ReviewIssueSchema),
});

export type ReviewDecision = z.infer<typeof ReviewDecisionSchema>;
