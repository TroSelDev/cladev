import fs from 'fs';
import path from 'path';

export interface CladevStatus {
  currentPhase: string;
  latestRound: number;
  lastUpdate: string;
  completedTasks: number;
  totalTasks: number;
  verificationSummary: string;
}

function parseLatestTransition(progressPath: string): {
  phase: string;
  round: number;
  timestamp: string;
} {
  if (!fs.existsSync(progressPath)) {
    return {
      phase: 'unknown',
      round: 0,
      timestamp: 'unknown',
    };
  }

  const lines = fs.readFileSync(progressPath, 'utf-8')
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.includes('Timestamp') && !line.includes('---'));

  if (lines.length === 0) {
    return {
      phase: 'unknown',
      round: 0,
      timestamp: 'unknown',
    };
  }

  const latest = lines[lines.length - 1].split('|').map((part) => part.trim()).filter(Boolean);
  return {
    timestamp: latest[0] ?? 'unknown',
    round: Number.parseInt(latest[1] ?? '0', 10) || 0,
    phase: latest[2] ?? 'unknown',
  };
}

function parseTaskSummary(trackingPath: string): {
  completed: number;
  total: number;
} {
  if (!fs.existsSync(trackingPath)) {
    return { completed: 0, total: 0 };
  }

  const rows = fs.readFileSync(trackingPath, 'utf-8')
    .split('\n')
    .filter((line) => line.startsWith('| T') && line.includes(' - '));

  const completed = rows.filter((row) => row.includes('| completed | yes |')).length;
  return {
    completed,
    total: rows.length,
  };
}

function parseVerificationSummary(trackingPath: string): string {
  if (!fs.existsSync(trackingPath)) return 'No tracking file found';

  const changeRows = fs.readFileSync(trackingPath, 'utf-8')
    .split('\n')
    .filter((line) => line.startsWith('| 20') && line.split('|').length >= 7);

  if (changeRows.length === 0) return 'No verification entries recorded';

  const latest = changeRows[0].split('|').map((item) => item.trim()).filter(Boolean);
  return latest[3] ?? 'Verification not recorded';
}

export function getCladevStatus(rootDir = process.cwd()): CladevStatus {
  const progressPath = path.join(rootDir, 'meta', 'progress.md');
  const trackingPath = path.join(rootDir, 'ClaDev-Implementation-Tracking.md');

  const latestTransition = parseLatestTransition(progressPath);
  const taskSummary = parseTaskSummary(trackingPath);
  const verificationSummary = parseVerificationSummary(trackingPath);

  return {
    currentPhase: latestTransition.phase,
    latestRound: latestTransition.round,
    lastUpdate: latestTransition.timestamp,
    completedTasks: taskSummary.completed,
    totalTasks: taskSummary.total,
    verificationSummary,
  };
}

export function formatCladevStatus(status: CladevStatus): string {
  return [
    'ClaDev status:',
    `- Phase: ${status.currentPhase}`,
    `- Latest round: ${status.latestRound}`,
    `- Last update: ${status.lastUpdate}`,
    `- Tasks complete: ${status.completedTasks}/${status.totalTasks}`,
    `- Latest verification: ${status.verificationSummary}`,
  ].join('\n');
}
