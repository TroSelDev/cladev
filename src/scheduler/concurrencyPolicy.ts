export interface RunningJob {
  id: string;
  agent: string;
  reasoningTier: 'standard' | 'medium' | 'high' | 'max';
  model: string;
}

export function canScheduleJob(activeJobs: RunningJob[], candidate: RunningJob): boolean {
  const isCodex = candidate.model.includes('codex');
  if (!isCodex) return true;

  return !activeJobs.some((job) =>
    job.model.includes('codex') && job.reasoningTier === candidate.reasoningTier,
  );
}
