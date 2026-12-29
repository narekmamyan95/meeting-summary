import type { Task } from '@meeting/shared';
import { describe, expect, it } from 'vitest';
import { formatText } from '../src/features/meeting/export/formatText';
import { groupByAssignee } from '../src/features/meeting/model/groupTasks';
import { summaryReducer } from '../src/features/meeting/model/summaryState';

const task = (id: string, assignee: string | null, deadline: string | null = null): Task => ({
  id,
  title: `Задача ${id}`,
  assignee,
  deadline,
});

describe('groupByAssignee', () => {
  it('сохраняет порядок людей и ставит общие задачи в конец', () => {
    const groups = groupByAssignee([
      task('1', null),
      task('2', 'Давид'),
      task('3', 'Анна'),
      task('4', 'Давид'),
    ]);
    expect(groups.map((g) => [g.assignee, g.tasks.map((t) => t.id)])).toEqual([
      ['Давид', ['2', '4']],
      ['Анна', ['3']],
      [null, ['1']],
    ]);
  });
});

describe('summaryReducer', () => {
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
