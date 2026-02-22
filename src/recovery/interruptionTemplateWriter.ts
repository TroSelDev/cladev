import fs from 'fs';

export interface InterruptedTaskRecord {
  taskId: string;
  status: 'committed' | 'interrupted' | 'not started';
  detail: string;
}

export function writeInterruptionTemplate(
  progressPath: string,
  batchId: string,
  tasks: InterruptedTaskRecord[],
  resumePlan: string,
): void {
  const lines = [
    `## Batch ${batchId} - INTERRUPTED`,
    ...tasks.map((task) => `- Task ${task.taskId}: ${task.status} (${task.detail})`),
    `- Resume plan: ${resumePlan}`,
    '',
  ];

  const existing = fs.existsSync(progressPath) ? fs.readFileSync(progressPath, 'utf-8') : '';
  fs.writeFileSync(progressPath, `${existing}${lines.join('\n')}`);
}
