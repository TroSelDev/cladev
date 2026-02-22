import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

function hashContent(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf-8').digest('hex');
}

export function ensureProjectDescriptionApproved(projectDescriptionPath: string): void {
  if (!fs.existsSync(projectDescriptionPath)) {
    throw new Error('Project description does not exist');
  }
  const content = fs.readFileSync(projectDescriptionPath, 'utf-8');
  if (!content.includes('Approved: true')) {
    throw new Error('Project description is not approved yet');
  }
}

export function enforceProjectDescriptionImmutability(
  projectDescriptionPath: string,
  lockPath = path.join(process.cwd(), 'meta', 'project-description.lock'),
): void {
  ensureProjectDescriptionApproved(projectDescriptionPath);

  const content = fs.readFileSync(projectDescriptionPath, 'utf-8');
  const digest = hashContent(content);
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });

  if (!fs.existsSync(lockPath)) {
    fs.writeFileSync(lockPath, digest + '\n');
    return;
  }

  const lockedDigest = fs.readFileSync(lockPath, 'utf-8').trim();
  if (lockedDigest !== digest) {
    throw new Error('Approved project description is immutable and has changed');
  }
}
