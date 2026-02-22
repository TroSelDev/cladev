import fs from 'fs';

export interface RejectedDependencyResult {
  rejectedFound: string[];
  allowed: boolean;
}

export function findRejectedDependencies(
  rejected: string[],
  packageJsonPath = 'package.json',
): RejectedDependencyResult {
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  const deps = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
  };

  const rejectedFound = rejected.filter((name) => Boolean(deps[name]));
  return {
    rejectedFound,
    allowed: rejectedFound.length === 0,
  };
}
