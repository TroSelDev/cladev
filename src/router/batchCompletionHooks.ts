import fs from 'fs';
import path from 'path';

import { appendLesson } from '../memory/lessonsLogger.js';
import { compressLessons } from '../memory/lessonsCompressor.js';
import { generateClaudeSummary } from '../memory/claudeSummaryGenerator.js';

export interface BatchCompletionInput {
  batchId: string;
  completedTasks: string[];
  newLessons: string[];
  knownIssues: string[];
}

export function runBatchCompletionHooks(input: BatchCompletionInput): void {
  const lessonsPath = path.join(process.cwd(), 'meta', 'lessons.md');

  for (const lesson of input.newLessons) {
    appendLesson({
      timestamp: new Date().toISOString(),
      source: `batch:${input.batchId}`,
      lesson,
    }, lessonsPath);
  }

  compressLessons(lessonsPath);

  const lessons = fs.existsSync(lessonsPath)
    ? fs.readFileSync(lessonsPath, 'utf-8').split('\n').filter((line) => line.startsWith('- [')).slice(-5)
    : [];

  generateClaudeSummary({
    projectName: 'ClaDev Agent Pipeline',
    architecture: ['Router-driven deterministic orchestration', 'Schema-validated inter-agent payloads'],
    structure: ['src/router', 'src/execution', 'src/review', 'src/recovery', 'src/memory'],
    completed: input.completedTasks,
    knownIssues: input.knownIssues,
    lessons,
  });
}
