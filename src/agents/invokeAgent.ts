import { TokenUsageLogger } from '../logging/tokenUsageLogger.js';

export interface InvokeAgentOptions<T> {
  agent: string;
  model: string;
  provider: 'anthropic' | 'openai';
  round: number;
  taskId?: string | null;
  invoke: () => Promise<{ result: T; inputTokens: number; outputTokens: number }>;
  tokenLogger?: TokenUsageLogger;
}

export async function invokeAgent<T>(options: InvokeAgentOptions<T>): Promise<T> {
  const tokenLogger = options.tokenLogger ?? new TokenUsageLogger();
  const startedAt = Date.now();

  try {
    const response = await options.invoke();
    tokenLogger.append({
      timestamp: new Date().toISOString(),
      agent: options.agent,
      model: options.model,
      provider: options.provider,
      input_tokens: response.inputTokens,
      output_tokens: response.outputTokens,
      duration_ms: Date.now() - startedAt,
      round: options.round,
      task_id: options.taskId ?? null,
    });
    return response.result;
  } catch (err) {
    tokenLogger.append({
      timestamp: new Date().toISOString(),
      agent: options.agent,
      model: options.model,
      provider: options.provider,
      input_tokens: 0,
      output_tokens: 0,
      duration_ms: Date.now() - startedAt,
      round: options.round,
      task_id: options.taskId ?? null,
    });
    throw err;
  }
}
