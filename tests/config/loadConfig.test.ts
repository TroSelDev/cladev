import fs from 'fs';
import os from 'os';
import path from 'path';

import { describe, expect, it } from 'vitest';

import { loadConfig } from '../../src/config/loadConfig.js';
import { defaultPipelineConfig } from '../../src/config/schema.js';

describe('loadConfig', () => {
  it('loads defaults and writes snapshot when config file is missing', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-config-'));
    const snapshotPath = path.join(tmp, 'effective-config.json');

    const config = loadConfig({
      configPath: path.join(tmp, 'missing-config.json'),
      snapshotPath,
    });

    expect(config.version).toBe(defaultPipelineConfig.version);
    expect(fs.existsSync(snapshotPath)).toBe(true);
  });

  it('fails fast on invalid config', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cladev-config-invalid-'));
    const configPath = path.join(tmp, 'config.json');
    fs.writeFileSync(configPath, JSON.stringify({ version: 'v1' }));

    expect(() => loadConfig({ configPath })).toThrow(/Pipeline config validation failed/);
  });
});
