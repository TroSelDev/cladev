import { describe, expect, it } from 'vitest';

import { checkCompatibility, schemaVersionRegistry } from '../../src/contracts/versioning.js';

describe('schema versioning', () => {
  it('requires migration notes for major bumps', () => {
    const result = checkCompatibility({ currentVersion: '1.2.0', nextVersion: '2.0.0' });
    expect(result.compatible).toBe(false);
  });

  it('allows major bump with migration note', () => {
    const result = checkCompatibility({
      currentVersion: '1.2.0',
      nextVersion: '2.0.0',
      migrationNote: 'Added required field',
    });
    expect(result.compatible).toBe(true);
  });

  it('exports baseline schema registry', () => {
    expect(schemaVersionRegistry.length).toBeGreaterThan(0);
  });
});
