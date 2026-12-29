import type { Task } from '@meeting/shared';

export interface MoveTarget {
  /** чья карточка: имя или null для общих задач */
  assignee: string | null;
  /** задача, на место которой кладём; null — в конец карточки */
  overId: string | null;
}

/**
 * Переносит задачу и, если нужно, меняет ответственного.
 * Внутри одной карточки работает как перестановка: вниз — после цели, вверх — перед ней.
 */
export function moveTask(tasks: readonly Task[], id: string, target: MoveTarget): Task[] {
  const from = tasks.findIndex((task) => task.id === id);
  const task = tasks[from];
  if (!task || target.overId === id) return [...tasks];

  const moved: Task = { ...task, assignee: target.assignee };
  const rest = tasks.filter((item) => item.id !== id);
  const overIndex = target.overId ? rest.findIndex((item) => item.id === target.overId) : -1;

  let index: number;
  if (overIndex < 0) {
    // в конец карточки; если она пуста, в конец списка, порядок карточек выправит orderByGroup
    const last = rest.findLastIndex((item) => item.assignee === target.assignee);
    index = last < 0 ? rest.length : last + 1;
  } else {
    const sameGroup = task.assignee === target.assignee;
    const movingDown = sameGroup && from <= overIndex;
    index = movingDown ? overIndex + 1 : overIndex;
  }

  rest.splice(index, 0, moved);
  return rest;
}
