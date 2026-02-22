import fs from 'fs';

const REQUIRED_DEPENDENCIES = ['execa', 'p-queue', 'date-fns', 'diff'];

export interface DependencyCheckResult {
  ok: boolean;
  missing: string[];
}

export function checkRequiredDependencies(packageJsonPath = 'package.json'): DependencyCheckResult {
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  const deps = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
  };

  const missing = REQUIRED_DEPENDENCIES.filter((dep) => !deps[dep]);
  return {
    ok: missing.length === 0,
    missing,
  };
}

export function assertRequiredDependencies(packageJsonPath = 'package.json'): void {
  const result = checkRequiredDependencies(packageJsonPath);
  if (!result.ok) {
    throw new Error(`Missing required dependencies: ${result.missing.join(', ')}. Install them before startup.`);
  }
}
