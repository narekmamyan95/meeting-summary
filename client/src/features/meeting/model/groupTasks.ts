import type { Task } from '@meeting/shared';

export interface TaskGroup {
  /** null — общие задачи без ответственного */
  assignee: string | null;
  tasks: Task[];
}

/**
 * Один проход по списку, O(n). Карточки идут в порядке order,
 * остальные — в порядке появления в списке. Пустых карточек нет.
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

  return [...groups]
    .filter(([, list]) => list.length > 0)
    .map(([assignee, list]) => ({ assignee, tasks: list }));
}

/** Порядок карточек на экране. */
export const groupOrder = (tasks: readonly Task[]) =>
  groupByAssignee(tasks).map((group) => group.assignee);

/** Первый показ: люди в порядке разговора, общие задачи в конце. */
export const initialOrder = (tasks: readonly Task[]) => {
  const order = groupOrder(tasks);
  return order.includes(null) ? [...order.filter((a) => a !== null), null] : order;
};

/** Задачи лежат блоками в порядке карточек: копия и PDF совпадают с экраном. */
export const orderByGroup = (tasks: readonly Task[], order: readonly (string | null)[]) =>
  groupByAssignee(tasks, order).flatMap((group) => group.tasks);
