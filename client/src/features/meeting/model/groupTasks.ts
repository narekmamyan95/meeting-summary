import type { Task } from '@meeting/shared';

export interface TaskGroup {
  /** null — общие задачи без ответственного */
  assignee: string | null;
  tasks: Task[];
}

/**
 * Один проход по списку, O(n). Map сохраняет порядок появления людей,
 * общие задачи всегда идут последними.
 * order задаёт порядок карточек заранее и оставляет пустые: так при
 * перетаскивании карточка не исчезает и не прыгает.
 */
export function groupByAssignee(
  tasks: readonly Task[],
  order: readonly (string | null)[] = [],
): TaskGroup[] {
  const groups = new Map<string | null, Task[]>(order.map((assignee) => [assignee, []]));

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

/** Задачи лежат блоками по людям, в порядке карточек: копия и PDF совпадают с экраном. */
export const orderByGroup = (tasks: readonly Task[], order?: readonly (string | null)[]) =>
  groupByAssignee(tasks, order).flatMap((group) => group.tasks);

/** Порядок карточек на экране. */
export const groupOrder = (tasks: readonly Task[]) =>
  groupByAssignee(tasks).map((group) => group.assignee);
