import { BatchResult } from '../contracts/batchResult.js';

export function verifyCommitPerTask(batchResult: BatchResult): { valid: boolean; reason?: string } {
  const completed = batchResult.task_results.filter((result) => result.status === 'done');
  const commitHashes = completed.map((result) => result.commit_hash).filter((hash): hash is string => Boolean(hash));

  if (commitHashes.length !== completed.length) {
    return { valid: false, reason: 'Missing commit hash for one or more completed tasks' };
  }

  const uniqueHashes = new Set(commitHashes);
  if (uniqueHashes.size !== commitHashes.length) {
    return { valid: false, reason: 'Commit hash reuse detected between completed tasks' };
  }

  return { valid: true };
}
