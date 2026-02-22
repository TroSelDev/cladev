export interface RetryStatus {
  threadId: string;
  count: number;
  exceeded: boolean;
}

export class RejectionRetryTracker {
  private readonly counters = new Map<string, number>();

  constructor(private readonly maxRetries: number) {}

  increment(threadId: string): RetryStatus {
    const next = (this.counters.get(threadId) ?? 0) + 1;
    this.counters.set(threadId, next);
    return {
      threadId,
      count: next,
      exceeded: next > this.maxRetries,
    };
  }

  getCount(threadId: string): number {
    return this.counters.get(threadId) ?? 0;
  }
}
