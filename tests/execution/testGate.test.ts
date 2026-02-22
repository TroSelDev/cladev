import { describe, expect, it } from 'vitest';

import { runTestGate } from '../../src/execution/testGate.js';

describe('runTestGate', () => {
  it('reports pass path', () => {
    const result = runTestGate('node -e "process.exit(0)"');
    expect(result.passed).toBe(true);
    expect(result.exitCode).toBe(0);
  });

  it('reports fail path', () => {
    const result = runTestGate('node -e "process.exit(1)"');
    expect(result.passed).toBe(false);
    expect(result.exitCode).toBe(1);
  });
});
