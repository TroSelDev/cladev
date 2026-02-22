import { TaskListSchema, TaskRecord } from '../contracts/taskSchema.js';

function parseCsv(value: string): string[] {
  if (!value.trim()) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeTaskId(value: string): string {
  return value.startsWith('Task ') ? value : `Task ${value}`;
}

export function parseTasksMarkdown(markdown: string): TaskRecord[] {
  const escapeRegex = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const blocks = markdown
    .split(/^##\s+/m)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `## ${part}`);

  const tasks = blocks.map((block) => {
    const heading = block.match(/^##\s+Task\s+(\d{3}):\s+(.+)$/m);
    if (!heading) {
      throw new Error(`Invalid task heading block: ${block.split('\n')[0]}`);
    }

    const id = `Task ${heading[1]}`;
    const title = heading[2].trim();

    const getField = (label: string): string => {
      const re = new RegExp(`^-\\s+${escapeRegex(label)}:\\s+(.+)$`, 'm');
      const match = block.match(re);
      if (!match) {
        throw new Error(`Missing field ${label} for ${id}`);
      }
      return match[1].trim();
    };

    const getAcceptanceCriteria = (): string[] => {
      const section = block.match(/^-\s+Acceptance criteria:\s*([\s\S]*?)(?:\n-\s+Batch:|$)/m);
      if (!section) {
        throw new Error(`Missing acceptance criteria for ${id}`);
      }
      return section[1]
        .split('\n')
        .map((line) => line.replace(/^-\s*/, '').trim())
        .filter(Boolean);
    };

    const rawDependencies = getField('Dependencies');
    const dependencies = rawDependencies === 'none'
      ? []
      : parseCsv(rawDependencies).map((dep) => dep.replace(/^Task\s*/i, 'Task ')).map(normalizeTaskId);

    return {
      id,
      title,
      status: getField('Status') as TaskRecord['status'],
      risk: getField('Risk') as TaskRecord['risk'],
      infosecRelevant: getField('Infosec-relevant').toLowerCase() === 'yes',
      filesRead: parseCsv(getField('Files \(read\)')),
      filesWrite: parseCsv(getField('Files \(write\)')).map((value) => value.replace(/\s+\(new\)|\s+\(modify\)/g, '')),
      dependencies,
      acceptanceCriteria: getAcceptanceCriteria(),
      batch: parseInt(getField('Batch'), 10),
    };
  });

  return TaskListSchema.parse(tasks);
}
