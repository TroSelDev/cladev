import { execSync } from 'child_process';

export interface TestGateResult {
  passed: boolean;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
}

export function runTestGate(command: string, cwd = process.cwd()): TestGateResult {
  try {
    const stdout = execSync(command, { cwd, encoding: 'utf-8', stdio: 'pipe' });
    return {
      passed: true,
      command,
      stdout,
      stderr: '',
      exitCode: 0,
    };
  } catch (err: unknown) {
    const error = err as { status?: number; stdout?: string; stderr?: string };
    return {
      passed: false,
      command,
      stdout: error.stdout ?? '',
      stderr: error.stderr ?? '',
      exitCode: error.status ?? 1,
    };
  }
}
