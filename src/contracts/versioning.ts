export interface SchemaVersionRecord {
  name: string;
  version: string;
}

export interface CompatibilityCheckInput {
  currentVersion: string;
  nextVersion: string;
  migrationNote?: string;
}

function parseSemver(version: string): [number, number, number] {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) {
    throw new Error(`Invalid semantic version: ${version}`);
  }
  return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)];
}

export function checkCompatibility(input: CompatibilityCheckInput): { compatible: boolean; reason?: string } {
  const [currMajor] = parseSemver(input.currentVersion);
  const [nextMajor] = parseSemver(input.nextVersion);

  if (nextMajor < currMajor) {
    return { compatible: false, reason: 'Schema version regression is not allowed' };
  }

  if (nextMajor > currMajor && !input.migrationNote) {
    return { compatible: false, reason: 'Major version bump requires migration note' };
  }

  return { compatible: true };
}

export const schemaVersionRegistry: SchemaVersionRecord[] = [
  { name: 'TaskSchema', version: '1.0.0' },
  { name: 'BatchResultSchema', version: '1.0.0' },
  { name: 'ReviewDecisionSchema', version: '1.0.0' },
  { name: 'InfSecDecisionSchema', version: '1.0.0' },
  { name: 'TokenUsageSchema', version: '1.0.0' },
  { name: 'EscalationSchema', version: '1.0.0' },
  { name: 'EventSchema', version: '1.0.0' },
];
