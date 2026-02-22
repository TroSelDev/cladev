import { execSync } from 'child_process';

export interface InterruptionResult {
  interrupted: boolean;
  stashRef: string | null;
  statusOutput: string;
}

export interface InterruptionDeps {
  run: (cmd: string) => string;
}

const defaultDeps: InterruptionDeps = {
  run: (cmd) => execSync(cmd, { encoding: 'utf-8' }).trim(),
};

export function handleInterruption(deps: InterruptionDeps = defaultDeps): InterruptionResult {
  const statusOutput = deps.run('git status --porcelain');
  if (!statusOutput) {
    return {
      interrupted: false,
      stashRef: null,
      statusOutput,
    };
  }

  const stamp = new Date().toISOString();
  const stashOutput = deps.run(`git stash push -u -m "cladev-interruption-${stamp}"`);
  const stashRefMatch = stashOutput.match(/stash@\{\d+\}/);

  return {
    interrupted: true,
    stashRef: stashRefMatch ? stashRefMatch[0] : 'stash@{0}',
    statusOutput,
  };
}
