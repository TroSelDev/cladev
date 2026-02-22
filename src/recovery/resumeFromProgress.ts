import fs from 'fs';

export interface ResumeCheckpoint {
  round: number;
  phase: string;
  action: string;
}

export function resumeFromProgress(progressPath: string): ResumeCheckpoint {
  if (!fs.existsSync(progressPath)) {
    throw new Error('Progress ledger missing; cannot resume');
  }

  const lines = fs
    .readFileSync(progressPath, 'utf-8')
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.includes('---') && !line.includes('Timestamp'));

  if (lines.length === 0) {
    throw new Error('No transitions found in progress ledger');
  }

  const latest = lines[lines.length - 1]
    .split('|')
    .map((value) => value.trim())
    .filter(Boolean);

  return {
    round: parseInt(latest[1], 10),
    phase: latest[2],
    action: latest[3],
  };
}
