import { z } from 'zod';
import { describe, expect, it } from 'vitest';

import { shouldValidateDocument, validateStructured } from '../../src/validation/structuredValidator.js';

describe('structured validator', () => {
  it('validates structured payloads and reports schema errors', () => {
    const schema = z.object({ id: z.string() });
    const ok = validateStructured(schema, { id: 'a' });
    const bad = validateStructured(schema, { no: 'id' });

    expect(ok.ok).toBe(true);
    expect(bad.ok).toBe(false);
  });

  it('supports prose validation bypass policy', () => {
    expect(shouldValidateDocument('prose', { validateStructuredOutput: true, validateProseDocuments: false })).toBe(false);
  });
});
