import fs from 'fs';
import path from 'path';

export interface ProgressEntry {
  timestamp: string;
  round: number;
  phase: string;
  action: string;
  outcome: string;
  notes: string;
}

const HEADER = `# Pipeline Progress Ledger

## Transition Log

| Timestamp | Round | Phase | Action | Outcome | Notes |
| --- | --- | --- | --- | --- | --- |
`;

const INTERRUPTIONS_HEADER = `
## Interruptions

None.
`;

export class ProgressLedger {
  readonly filePath: string;

  constructor(filePath = path.join(process.cwd(), 'meta', 'progress.md')) {
    this.filePath = filePath;
    this.ensureInitialized();
  }

  ensureInitialized(): void {
    if (fs.existsSync(this.filePath)) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, HEADER + INTERRUPTIONS_HEADER);
  }

  append(entry: ProgressEntry): void {
    const line = `| ${entry.timestamp} | ${entry.round} | ${entry.phase} | ${entry.action} | ${entry.outcome} | ${entry.notes} |\n`;
    const content = fs.readFileSync(this.filePath, 'utf-8');
    const splitToken = '\n## Interruptions\n';
    const [beforeInterruptions, afterInterruptions] = content.split(splitToken);
    const next = `${beforeInterruptions}${line}${splitToken}${afterInterruptions}`;
    fs.writeFileSync(this.filePath, next);
  }

  parseTransitions(): ProgressEntry[] {
    const content = fs.readFileSync(this.filePath, 'utf-8');
    return content
      .split('\n')
      .filter((line) => line.startsWith('| ') && !line.includes('---') && !line.includes('Timestamp'))
      .map((line) => {
        const cols = line.split('|').map((item) => item.trim()).filter(Boolean);
        return {
          timestamp: cols[0],
          round: parseInt(cols[1], 10),
          phase: cols[2],
          action: cols[3],
          outcome: cols[4],
          notes: cols[5],
        };
      });
  }
}
