import { ZodError } from 'zod';

import { BatchResult, BatchResultSchema } from '../contracts/batchResult.js';

export interface CoderValidationResult {
  result: BatchResult;
  retries: number;
  validationErrors: string[];
}

export async function parseCoderResultWithRetries(
  invoke: () => Promise<unknown>,
  maxRetries = 3,
): Promise<CoderValidationResult> {
  const validationErrors: string[] = [];

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    const payload = await invoke();
    const parsed = BatchResultSchema.safeParse(payload);

    if (parsed.success) {
      return { result: parsed.data, retries: attempt - 1, validationErrors };
    }

    const err = parsed.error as ZodError;
    const message = err.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    validationErrors.push(`attempt_${attempt}: ${message}`);
  }

  throw new Error(`BatchResult validation failed after ${maxRetries} attempts: ${validationErrors.join(' | ')}`);
}
