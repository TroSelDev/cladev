import { describe, expect, it } from 'vitest';

import { parseCoderResultWithRetries } from '../../src/execution/coderResultHandler.js';

describe('SAT-002 format retry', () => {
  it('escalates after third malformed response', async () => {
    await expect(parseCoderResultWithRetries(async () => ({ malformed: true }), 3)).rejects.toThrow(/after 3 attempts/);
  });
});
