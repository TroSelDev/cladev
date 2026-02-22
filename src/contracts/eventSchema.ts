import { z } from 'zod';

import { PHASE_STATES, ROUTER_EVENTS } from './eventCatalog.js';

export const EventSchema = z.object({
  event_id: z.string().uuid(),
  timestamp: z.string().datetime(),
  round: z.number().int().nonnegative(),
  phase: z.enum(PHASE_STATES),
  actor: z.string().min(1),
  event: z.enum(ROUTER_EVENTS),
  risk_level: z.enum(['low', 'medium', 'high']),
  context_refs: z.array(z.string().min(1)),
  decision: z.string().optional(),
  retry_count: z.number().int().nonnegative().optional(),
  escalation_level: z.number().int().nonnegative().optional(),
});

export type RouterEventPayload = z.infer<typeof EventSchema>;
