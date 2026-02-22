import { PipelineConfig } from '../config/schema.js';
import { loadConfig } from '../config/loadConfig.js';

export interface BootstrapRuntime {
  config: PipelineConfig;
  startedAt: string;
}

export function bootstrapRuntime(configPath?: string): BootstrapRuntime {
  const config = loadConfig({ configPath });
  return {
    config,
    startedAt: new Date().toISOString(),
  };
}
