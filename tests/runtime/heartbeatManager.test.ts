import { describe, expect, it, vi } from 'vitest';

import { createHeartbeatManager } from '../../src/runtime/heartbeatManager.js';

describe('heartbeat manager', () => {
  it('starts and stops heartbeat intervals', () => {
    vi.useFakeTimers();
    const ping = vi.fn();

    const manager = createHeartbeatManager(1, ping);
    manager.start();
    vi.advanceTimersByTime(2100);
    manager.stop();

    expect(manager.isRunning()).toBe(false);
    expect(ping).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
