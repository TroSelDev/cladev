import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { assertRequiredDependencies, checkRequiredDependencies } from '../../src/runtime/dependencyChecks.js';

describe('dependency checks', () => {
  it('detects missing required dependencies', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-deps-missing-'));
    const pkg = path.join(tmp, 'package.json');
    fs.writeFileSync(pkg, JSON.stringify({ dependencies: { execa: '^9.0.0' } }));

    const result = checkRequiredDependencies(pkg);
    expect(result.ok).toBe(false);
    expect(result.missing).toContain('p-queue');
  });

  it('throws actionable error when dependencies are missing', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-deps-throw-'));
    const pkg = path.join(tmp, 'package.json');
    fs.writeFileSync(pkg, JSON.stringify({ dependencies: {} }));

    expect(() => assertRequiredDependencies(pkg)).toThrow(/Missing required dependencies/);
  });
});
