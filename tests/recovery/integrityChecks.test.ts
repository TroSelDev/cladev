import { describe, expect, it } from 'vitest';

import { runResumeIntegrityChecks } from '../../src/recovery/integrityChecks.js';

describe('integrity checks', () => {
  it('fails when dirty workspace has no stash and docs are missing', () => {
    const result = runResumeIntegrityChecks(
      { requiredDocs: ['docs/a.md'] },
      {
        run: (cmd) => (cmd.includes('status') ? ' M src/a.ts' : ''),
        exists: () => false,
      },
    );

    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });

  it('passes when workspace clean and docs present', () => {
    const result = runResumeIntegrityChecks(
      { requiredDocs: ['docs/a.md'] },
      {
        run: () => '',
        exists: () => true,
      },
    );

    expect(result.ok).toBe(true);
  });
});
