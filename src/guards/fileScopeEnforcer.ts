import { TaskRecord } from '../contracts/taskSchema.js';

export interface FileScopeResult {
  allowed: boolean;
  unauthorized: string[];
}

export function enforceFileWriteScope(task: TaskRecord, changedFiles: string[]): FileScopeResult {
  const allowed = new Set(task.filesWrite);
  const unauthorized = changedFiles.filter((file) => !allowed.has(file));
  return {
    allowed: unauthorized.length === 0,
    unauthorized,
  };
}
