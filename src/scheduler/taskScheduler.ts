import { TaskRecord } from '../contracts/taskSchema.js';

export function detectDependencyCycle(tasks: TaskRecord[]): string[] | null {
  const graph = new Map(tasks.map((task) => [task.id, task.dependencies]));
  const visiting = new Set<string>();
  const visited = new Set<string>();

  const dfs = (taskId: string): string[] | null => {
    if (visiting.has(taskId)) return [taskId];
    if (visited.has(taskId)) return null;

    visiting.add(taskId);
    for (const dep of graph.get(taskId) ?? []) {
      const cycle = dfs(dep);
      if (cycle) return [taskId, ...cycle];
    }
    visiting.delete(taskId);
    visited.add(taskId);
    return null;
  };

  for (const task of tasks) {
    const cycle = dfs(task.id);
    if (cycle) return cycle;
  }

  return null;
}

export function getReadyTasks(tasks: TaskRecord[]): TaskRecord[] {
  const done = new Set(tasks.filter((task) => task.status === 'done').map((task) => task.id));

  return tasks.filter(
    (task) => task.status === 'pending' && task.dependencies.every((dep) => done.has(dep)),
  );
}

export function toDependencyOrder(tasks: TaskRecord[]): TaskRecord[] {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const indegree = new Map(tasks.map((task) => [task.id, 0]));

  for (const task of tasks) {
    for (const dep of task.dependencies) {
      if (!byId.has(dep)) continue;
      indegree.set(task.id, (indegree.get(task.id) ?? 0) + 1);
    }
  }

  const queue = tasks.filter((task) => (indegree.get(task.id) ?? 0) === 0);
  const ordered: TaskRecord[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    ordered.push(current);

    for (const candidate of tasks) {
      if (!candidate.dependencies.includes(current.id)) continue;
      indegree.set(candidate.id, (indegree.get(candidate.id) ?? 0) - 1);
      if ((indegree.get(candidate.id) ?? 0) === 0) {
        queue.push(candidate);
      }
    }
  }

  if (ordered.length !== tasks.length) {
    throw new Error('Dependency cycle detected; cannot compute deterministic order');
  }

  return ordered;
}
