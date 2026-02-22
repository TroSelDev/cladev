import { TaskRecord } from '../contracts/taskSchema.js';

export interface ReconciliationResult {
  completedTaskCount: number;
  commitCount: number;
  mismatched: boolean;
  updatedTasks: TaskRecord[];
}

export function reconcileCommitsToTasks(tasks: TaskRecord[], commits: string[]): ReconciliationResult {
  const completedTaskCount = tasks.filter((task) => task.status === 'done').length;
  const commitCount = commits.length;
  const mismatched = commitCount !== completedTaskCount;

  const updatedTasks = tasks.map((task) => {
    if (!mismatched) return task;
    if (task.status === 'pending' || task.status === 'in_progress') {
      return { ...task, status: 'interrupted' as const };
    }
    return task;
  });

  return {
    completedTaskCount,
    commitCount,
    mismatched,
    updatedTasks,
  };
}
