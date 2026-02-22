import fs from 'fs';
import path from 'path';

import { defaultPipelineConfig, PipelineConfig, PipelineConfigSchema } from './schema.js';

export interface ConfigLoadOptions {
  configPath?: string;
  snapshotPath?: string;
}

export function loadConfig(options: ConfigLoadOptions = {}): PipelineConfig {
  const projectRoot = process.cwd();
  const configPath = options.configPath
    ?? process.env.CLADEV_PIPELINE_CONFIG
    ?? path.join(projectRoot, 'pipeline', 'config.json');

  const sourcePayload = fs.existsSync(configPath)
    ? JSON.parse(fs.readFileSync(configPath, 'utf-8'))
    : defaultPipelineConfig;

  const parsed = PipelineConfigSchema.safeParse(sourcePayload);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '<root>'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Pipeline config validation failed: ${formatted}`);
  }

  const snapshotPath = options.snapshotPath
    ?? path.join(projectRoot, 'pipeline', 'effective-config.snapshot.json');
  fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
  fs.writeFileSync(snapshotPath, JSON.stringify(parsed.data, null, 2) + '\n');

  return parsed.data;
}
