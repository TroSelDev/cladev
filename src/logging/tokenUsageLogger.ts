import fs from 'fs';
import path from 'path';

import { TokenUsage, TokenUsageSchema } from '../contracts/tokenUsage.js';

export interface TokenUsageLoggerOptions {
  logPath?: string;
}

export class TokenUsageLogger {
  private readonly logPath: string;

  constructor(options: TokenUsageLoggerOptions = {}) {
    this.logPath = options.logPath ?? path.join(process.cwd(), 'logs', 'token-usage.jsonl');
    fs.mkdirSync(path.dirname(this.logPath), { recursive: true });
  }

  append(entry: TokenUsage): void {
    const parsed = TokenUsageSchema.parse(entry);
    fs.appendFileSync(this.logPath, `${JSON.stringify(parsed)}\n`, 'utf-8');
  }

  readAll(): TokenUsage[] {
    if (!fs.existsSync(this.logPath)) return [];
    return fs
      .readFileSync(this.logPath, 'utf-8')
      .split('\n')
      .filter(Boolean)
      .map((line) => TokenUsageSchema.parse(JSON.parse(line)));
  }
}
