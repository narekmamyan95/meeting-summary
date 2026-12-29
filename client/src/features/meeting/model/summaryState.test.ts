import type { Task } from '@meeting/shared';
import { describe, expect, it } from 'vitest';
import { groupByAssignee } from './groupTasks';
import { summaryReducer } from './summaryState';

const task = (id: string, assignee: string | null, deadline: string | null = null): Task => ({
  id,
  title: `Задача ${id}`,
  assignee,
  deadline,
});

describe('summaryReducer', () => {
  it('новый ответственный встаёт перед общими задачами', () => {
    const next = summaryReducer(
      {
        status: 'success',
        text: 't',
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
      { status: 'success', result: { summary: 's', tasks: [task('1', null)] }, text: 't' },
      { type: 'taskUpdated', task: task('1', 'Анна') },
    );
    if (next.status !== 'success') throw new Error('unexpected state');
    expect(groupByAssignee(next.result.tasks)[0]?.assignee).toBe('Анна');
  });
});
