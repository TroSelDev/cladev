import { describe, expect, it } from 'vitest';

import { handleInterruption } from '../../src/recovery/interruptionHandler.js';

describe('interruption handler', () => {
  it('returns no interruption when workspace clean', () => {
    const result = handleInterruption({ run: (cmd) => (cmd.includes('status') ? '' : '') });
    expect(result.interrupted).toBe(false);
    expect(result.stashRef).toBeNull();
  });

  it('stashes and records ref when workspace dirty', () => {
    const result = handleInterruption({
      run: (cmd) => {
        if (cmd.includes('status')) return ' M src/a.ts';
        return 'Saved working directory and index state WIP on main: stash@{0}';
      },
    });

    expect(result.interrupted).toBe(true);
    expect(result.stashRef).toBe('stash@{0}');
  });
});
