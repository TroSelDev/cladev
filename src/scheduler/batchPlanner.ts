import { TaskRecord } from '../contracts/taskSchema.js';

export interface PlannedBatch {
  id: string;
  taskIds: string[];
  size: number;
  overrideReason: string | null;
}

export function planBatches(
  tasks: TaskRecord[],
  minSize = 3,
  maxSize = 5,
): PlannedBatch[] {
  const sorted = [...tasks].sort((a, b) => a.batch - b.batch || a.id.localeCompare(b.id));
  const groups = new Map<number, TaskRecord[]>();

  for (const task of sorted) {
    const list = groups.get(task.batch) ?? [];
    list.push(task);
    groups.set(task.batch, list);
  }

  return [...groups.entries()].map(([batchId, batchTasks]) => {
    const size = batchTasks.length;
    return {
      id: `batch-${batchId}`,
      taskIds: batchTasks.map((task) => task.id),
      size,
      overrideReason: size < minSize || size > maxSize
        ? `Batch size ${size} outside policy ${minSize}-${maxSize}`
        : null,
    };
  });
}
