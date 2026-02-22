import fs from 'fs';
import path from 'path';

export interface ChangelogEntryInput {
  docName: 'project-description' | 'research-output' | 'prd' | 'tasks' | 'conventions';
  round: number;
  title: string;
  change: string;
  reason: string;
  approvedBy: 'Evaluator' | 'Human';
  affectedTasks: string;
  revisionHash: string;
}

export function writeDocChangelog(entry: ChangelogEntryInput, docsDir = path.join(process.cwd(), 'docs')): string {
  fs.mkdirSync(docsDir, { recursive: true });
  const filePath = path.join(docsDir, `${entry.docName}.changelog.md`);

  let content = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : '# Changelog\n\n';
  if (content.includes(`<!-- revision:${entry.revisionHash} -->`)) {
    return filePath;
  }

  const block = `## [${new Date().toISOString()}] Round ${entry.round} - ${entry.title}
- Change: ${entry.change}
- Reason: ${entry.reason}
- Approved by: ${entry.approvedBy}
- Affected tasks: ${entry.affectedTasks}
<!-- revision:${entry.revisionHash} -->

`;

  content += block;
  fs.writeFileSync(filePath, content);
  return filePath;
}
