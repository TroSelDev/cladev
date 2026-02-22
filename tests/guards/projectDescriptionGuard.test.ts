import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import {
  enforceProjectDescriptionImmutability,
  ensureProjectDescriptionApproved,
} from '../../src/guards/projectDescriptionGuard.js';

describe('project description guard', () => {
  it('blocks unapproved descriptions', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-brief-'));
    const doc = path.join(tmp, 'project-description.md');
    fs.writeFileSync(doc, '# Project\nApproved: false\n');
    expect(() => ensureProjectDescriptionApproved(doc)).toThrow(/not approved/i);
  });

  it('locks approved description immutability', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-brief-lock-'));
    const doc = path.join(tmp, 'project-description.md');
    const lock = path.join(tmp, 'lock');

    fs.writeFileSync(doc, '# Project\nApproved: true\n');
    enforceProjectDescriptionImmutability(doc, lock);

    fs.writeFileSync(doc, '# Project\nApproved: true\nChanged\n');
    expect(() => enforceProjectDescriptionImmutability(doc, lock)).toThrow(/immutable/i);
  });
});
