import fs from 'fs';
import path from 'path';

export interface RoundLogRecord {
  round: number;
  trigger_event: string;
  phase: string;
  agents: string[];
  decision: string;
  outputs: unknown;
  validation: { structured: boolean; errors: string[] };
  schema_version: string;
  timestamp: string;
}

export function writeRoundLog(record: RoundLogRecord, logsDir = path.join(process.cwd(), 'logs')): string {
  fs.mkdirSync(logsDir, { recursive: true });
  const filename = `round-${String(record.round).padStart(3, '0')}.json`;
  const filePath = path.join(logsDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(record, null, 2) + '\n');
  return filePath;
}
