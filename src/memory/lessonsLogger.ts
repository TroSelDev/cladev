import fs from 'fs';
import path from 'path';

export interface LessonEntry {
  timestamp: string;
  source: string;
  lesson: string;
}

export function appendLesson(
  entry: LessonEntry,
  lessonsPath = path.join(process.cwd(), 'meta', 'lessons.md'),
): void {
  fs.mkdirSync(path.dirname(lessonsPath), { recursive: true });
  if (!fs.existsSync(lessonsPath)) {
    fs.writeFileSync(lessonsPath, '# Lessons\n\n## Active\n\n');
  }

  const line = `- [${entry.timestamp}] (${entry.source}) ${entry.lesson}\n`;
  fs.appendFileSync(lessonsPath, line);
}
