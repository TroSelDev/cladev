import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { findRejectedDependencies } from '../../src/runtime/rejectedDependencyGuard.js';

describe('rejected dependency guard', () => {
  it('flags rejected dependency additions', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-rejected-'));
    const pkg = path.join(tmp, 'package.json');
    fs.writeFileSync(pkg, JSON.stringify({ dependencies: { langchain: '^0.1.0' } }));

    const result = findRejectedDependencies(['langchain', 'autogen'], pkg);
    expect(result.allowed).toBe(false);
    expect(result.rejectedFound).toEqual(['langchain']);
  });
});
