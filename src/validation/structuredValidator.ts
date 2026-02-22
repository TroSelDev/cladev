import { z } from 'zod';

import { ValidationPolicy, defaultValidationPolicy } from './validationPolicy.js';

export interface StructuredValidationResult<T> {
  ok: boolean;
  value?: T;
  errors: string[];
}

export function validateStructured<T>(
  schema: z.ZodType<T>,
  payload: unknown,
  policy: ValidationPolicy = defaultValidationPolicy,
): StructuredValidationResult<T> {
  if (!policy.validateStructuredOutput) {
    return { ok: true, value: payload as T, errors: [] };
  }

  const parsed = schema.safeParse(payload);
  if (parsed.success) {
    return { ok: true, value: parsed.data, errors: [] };
  }

  return {
    ok: false,
    errors: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
  };
}

export function shouldValidateDocument(kind: 'structured' | 'prose', policy: ValidationPolicy): boolean {
  return kind === 'structured' ? policy.validateStructuredOutput : policy.validateProseDocuments;
}
