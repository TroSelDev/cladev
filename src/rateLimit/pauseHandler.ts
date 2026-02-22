import fs from 'fs';
import path from 'path';

export interface PauseInput {
  phase: string;
  batchOrTask: string;
  resumeWindow: string;
  schedulerJobId: string;
}

export function createPauseArtifact(input: PauseInput, pausedPath = path.join(process.cwd(), 'meta', 'PAUSED.md')): string {
  const content = `# Pipeline Paused
- Timestamp: ${new Date().toISOString()}
- Reason: rate_limit_capacity_low
- Current phase: ${input.phase}
- Current batch/task: ${input.batchOrTask}
- Estimated resume window: ${input.resumeWindow}
- Scheduler job id: ${input.schedulerJobId}
`;

  fs.mkdirSync(path.dirname(pausedPath), { recursive: true });
  fs.writeFileSync(pausedPath, content);
  return pausedPath;
}
