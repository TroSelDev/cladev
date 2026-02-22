import fs from 'fs';
import path from 'path';

export interface TestEvidence {
  passed: number;
  failed: number;
  errors: number;
  status: 'pass' | 'fail';
}

export function persistTestEvidence(
  round: number,
  evidence: TestEvidence,
  logsDir = path.join(process.cwd(), 'logs'),
  progressPath = path.join(process.cwd(), 'meta', 'progress.md'),
): string {
  const roundPath = path.join(logsDir, `round-${String(round).padStart(3, '0')}.json`);
  if (!fs.existsSync(roundPath)) {
    throw new Error(`Round log not found: ${roundPath}`);
  }

  const current = JSON.parse(fs.readFileSync(roundPath, 'utf-8')) as Record<string, unknown>;
  current.test_evidence = evidence;
  fs.writeFileSync(roundPath, JSON.stringify(current, null, 2) + '\n');

  if (fs.existsSync(progressPath)) {
    const line = `| ${new Date().toISOString()} | ${round} | implementation_in_progress | test_evidence | ${evidence.status} | passed=${evidence.passed}, failed=${evidence.failed}, errors=${evidence.errors} |\n`;
    const content = fs.readFileSync(progressPath, 'utf-8');
    const [beforeInterruptions, afterInterruptions] = content.split('\n## Interruptions\n');
    fs.writeFileSync(progressPath, `${beforeInterruptions}${line}\n## Interruptions\n${afterInterruptions}`);
  }

  return roundPath;
}

export function assertTestEvidencePresent(roundLogPath: string): void {
  const data = JSON.parse(fs.readFileSync(roundLogPath, 'utf-8')) as Record<string, unknown>;
  if (!data.test_evidence) {
    throw new Error('Batch cannot be approved without test evidence');
  }
}
