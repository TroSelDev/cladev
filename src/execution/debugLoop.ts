export interface DebugAttempt {
  attempt: number;
  success: boolean;
  summary: string;
}

export interface DebugLoopResult {
  success: boolean;
  attempts: DebugAttempt[];
  escalated: boolean;
}

export async function runDebugLoop(
  debugFn: (attempt: number) => Promise<{ success: boolean; summary: string }>,
  maxRetries = 3,
): Promise<DebugLoopResult> {
  const attempts: DebugAttempt[] = [];

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    const result = await debugFn(attempt);
    attempts.push({ attempt, success: result.success, summary: result.summary });
    if (result.success) {
      return { success: true, attempts, escalated: false };
    }
  }

  return { success: false, attempts, escalated: true };
}
