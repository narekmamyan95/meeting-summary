import type { Task } from '@meeting/shared';

export interface TaskGroup {
  /** null — общие задачи без ответственного */
  assignee: string | null;
  tasks: Task[];
}

/**
 * Один проход по списку, O(n). Map сохраняет порядок появления людей,
 * общие задачи всегда идут последними.
 */
export function groupByAssignee(tasks: readonly Task[]): TaskGroup[] {
  const groups = new Map<string | null, Task[]>();

  for (const task of tasks) {
    const group = groups.get(task.assignee);
    if (group) group.push(task);
    else groups.set(task.assignee, [task]);
  }

  const common = groups.get(null);
  groups.delete(null);
  const result: TaskGroup[] = [...groups].map(([assignee, list]) => ({ assignee, tasks: list }));
  if (common) result.push({ assignee: null, tasks: common });

  return result;
}
