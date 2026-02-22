export interface ResumeJob {
  jobId: string;
  eta: string;
}

export interface ResumeSchedulerDeps {
  createTask: (prompt: string, whenIso: string) => Promise<string>;
}

export async function scheduleResume(
  deps: ResumeSchedulerDeps,
  etaIso: string,
  checkpointRef: string,
): Promise<ResumeJob> {
  const prompt = `Resume ClaDev pipeline from checkpoint ${checkpointRef}`;
  const jobId = await deps.createTask(prompt, etaIso);
  return { jobId, eta: etaIso };
}
