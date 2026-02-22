import fs from 'fs';

export interface CompressionResult {
  compressed: boolean;
  activeCount: number;
}

export function compressLessons(
  lessonsPath: string,
  maxActiveEntries = 50,
  compressCount = 30,
): CompressionResult {
  if (!fs.existsSync(lessonsPath)) {
    return { compressed: false, activeCount: 0 };
  }

  const content = fs.readFileSync(lessonsPath, 'utf-8');
  const lines = content.split('\n');
  const lessonLines = lines.filter((line) => line.startsWith('- ['));

  if (lessonLines.length <= maxActiveEntries) {
    return { compressed: false, activeCount: lessonLines.length };
  }

  const toCompress = lessonLines.slice(0, compressCount);
  const remaining = lessonLines.slice(compressCount);

  const summaryBlock = [
    '',
    `## Compressed Summary (${new Date().toISOString()})`,
    `- Compressed ${toCompress.length} lessons into summary bucket.`,
    ...toCompress.slice(0, 5).map((line) => `- ${line.replace(/^- \[[^\]]+\]\s+/, '')}`),
    '',
  ];

  const rebuilt = [
    '# Lessons',
    '',
    '## Active',
    '',
    ...remaining,
    ...summaryBlock,
    '',
  ].join('\n');

  fs.writeFileSync(lessonsPath, rebuilt);
  return { compressed: true, activeCount: remaining.length };
}
