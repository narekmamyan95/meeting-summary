import type { Task } from '@meeting/shared';
import { describe, expect, it } from 'vitest';
import { groupByAssignee, initialOrder, orderByGroup } from './groupTasks';

const task = (id: string, assignee: string | null, deadline: string | null = null): Task => ({
  id,
  title: `Задача ${id}`,
  assignee,
  deadline,
});

describe('groupByAssignee', () => {
  const list = [task('1', null), task('2', 'Давид'), task('3', 'Анна'), task('4', 'Давид')];
  const view = (tasks: Task[], order?: (string | null)[]) =>
    groupByAssignee(tasks, order).map((g) => [g.assignee, g.tasks.map((t) => t.id)]);

  it('при первом показе сохраняет порядок людей и ставит общие задачи в конец', () => {
    expect(view(list, initialOrder(list))).toEqual([
      ['Давид', ['2', '4']],
      ['Анна', ['3']],
      [null, ['1']],
    ]);
  });

  it('после перестановки карточек держит новый порядок, и общие задачи тоже', () => {
    const order = [null, 'Анна', 'Давид'];
    const tasks = orderByGroup(list, order);
    expect(view(tasks).map(([assignee]) => assignee)).toEqual(order);
    expect(tasks.map((t) => t.id)).toEqual(['1', '3', '2', '4']);
  });

  it('не показывает пустых карточек из order', () => {
    expect(view([task('1', 'Анна')], ['Давид', 'Анна'])).toEqual([['Анна', ['1']]]);
  });
});
