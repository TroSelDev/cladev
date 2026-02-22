export interface HeartbeatController {
  start: () => void;
  stop: () => void;
  isRunning: () => boolean;
}

export function createHeartbeatManager(
  heartbeatIntervalSeconds: number,
  ping: () => void,
): HeartbeatController {
  let timer: ReturnType<typeof setInterval> | null = null;

  return {
    start: () => {
      if (timer) return;
      timer = setInterval(ping, heartbeatIntervalSeconds * 1000);
    },
    stop: () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    },
    isRunning: () => timer !== null,
  };
}
