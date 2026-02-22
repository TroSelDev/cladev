import { execSync } from 'child_process';
import fs from 'fs';

export interface IntegrityCheckInput {
  requiredDocs: string[];
}

export interface IntegrityCheckResult {
  ok: boolean;
  errors: string[];
}

export interface IntegrityCheckDeps {
  run: (command: string) => string;
  exists: (path: string) => boolean;
}

const defaultDeps: IntegrityCheckDeps = {
  run: (command: string) => execSync(command, { encoding: 'utf-8' }).trim(),
  exists: (filePath: string) => fs.existsSync(filePath),
};

export function runResumeIntegrityChecks(
  input: IntegrityCheckInput,
  deps: IntegrityCheckDeps = defaultDeps,
): IntegrityCheckResult {
  const errors: string[] = [];

  const dirty = deps.run('git status --porcelain').length > 0;
  if (dirty && deps.run('git stash list').length === 0) {
    errors.push('Workspace has uncommitted changes and no tracked stash entries');
  }

  for (const doc of input.requiredDocs) {
    if (!deps.exists(doc)) {
      errors.push(`Missing required artifact: ${doc}`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}
