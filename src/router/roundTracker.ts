import fs from 'fs';
import path from 'path';

interface RoundState {
  currentRound: number;
}

export class RoundTracker {
  private readonly statePath: string;

  constructor(statePath = path.join(process.cwd(), 'logs', 'round-state.json')) {
    this.statePath = statePath;
    fs.mkdirSync(path.dirname(this.statePath), { recursive: true });
  }

  current(): number {
    if (!fs.existsSync(this.statePath)) return 0;
    const data = JSON.parse(fs.readFileSync(this.statePath, 'utf-8')) as RoundState;
    return data.currentRound;
  }

  next(): number {
    const nextRound = this.current() + 1;
    fs.writeFileSync(this.statePath, JSON.stringify({ currentRound: nextRound }, null, 2) + '\n');
    return nextRound;
  }
}
