import fs from 'fs';
import path from 'path';

export interface ClaudeSummaryInput {
  projectName: string;
  architecture: string[];
  structure: string[];
  completed: string[];
  knownIssues: string[];
  lessons: string[];
}

export function generateClaudeSummary(
  input: ClaudeSummaryInput,
  outputPath = path.join(process.cwd(), 'meta', 'CLAUDE.md'),
): string {
  const content = `# Project Status - ${input.projectName}

## Architecture
${input.architecture.map((item) => `- ${item}`).join('\n')}

## Structure
${input.structure.map((item) => `- ${item}`).join('\n')}

## Completed
${input.completed.map((item) => `- ${item}`).join('\n')}

## Known issues
${input.knownIssues.map((item) => `- ${item}`).join('\n')}

## Important lessons
${input.lessons.map((item) => `- ${item}`).join('\n')}
`;

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, content);
  return outputPath;
}
