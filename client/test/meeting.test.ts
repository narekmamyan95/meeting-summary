import type { Task } from '@meeting/shared';
import { describe, expect, it } from 'vitest';
import { formatText } from '../src/features/meeting/export/formatText';
import {
  groupByAssignee,
  initialOrder,
  orderByGroup,
} from '../src/features/meeting/model/groupTasks';
import { summaryReducer } from '../src/features/meeting/model/summaryState';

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

describe('summaryReducer', () => {
  it('новый ответственный встаёт перед общими задачами', () => {
    const next = summaryReducer(
      {
        status: 'success',
        result: { summary: 's', tasks: [task('1', 'Давид'), task('2', null), task('3', null)] },
      },
      { type: 'taskUpdated', task: task('3', 'Анна') },
    );
    if (next.status !== 'success') throw new Error('unexpected state');
    expect(groupByAssignee(next.result.tasks).map((g) => g.assignee)).toEqual([
      'Давид',
      'Анна',
      null,
    ]);
  });

  it('правка задачи перегруппировывает список', () => {
    const next = summaryReducer(
      { status: 'success', result: { summary: 's', tasks: [task('1', null)] } },
      { type: 'taskUpdated', task: task('1', 'Анна') },
    );
    if (next.status !== 'success') throw new Error('unexpected state');
    expect(groupByAssignee(next.result.tasks)[0]?.assignee).toBe('Анна');
  });
});

describe('formatText', () => {
  it('не добавляет пустых ответственных и сроков', () => {
    const text = formatText({
      summary: 'Итог',
      tasks: [task('1', null), task('2', 'Анна', 'в пятницу')],
    });
    expect(text).toContain('- Задача 1\n- Задача 2 (Анна · в пятницу)');
  });

  it('прямо говорит, что задач не было', () => {
    expect(formatText({ summary: 'Итог', tasks: [] })).toContain('задачи не обсуждали');
  });
});
