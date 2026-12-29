import type { Task } from '@meeting/shared';
import { describe, expect, it } from 'vitest';
import { groupByAssignee, orderByGroup } from '../src/features/meeting/model/groupTasks';
import { moveTask } from '../src/features/meeting/model/moveTask';

const task = (id: string, assignee: string | null): Task => ({
  id,
  title: id,
  assignee,
  deadline: null,
});

const tasks = [task('d1', 'Давид'), task('d2', 'Давид'), task('d3', 'Давид'), task('a1', 'Анна')];
const ids = (list: Task[]) => list.map((t) => `${t.id}:${t.assignee ?? '-'}`);

describe('moveTask', () => {
  it('внутри карточки вниз ставит после цели', () => {
    expect(ids(moveTask(tasks, 'd1', { assignee: 'Давид', overId: 'd2' }))).toEqual([
      'd2:Давид',
      'd1:Давид',
      'd3:Давид',
      'a1:Анна',
    ]);
  });

  it('внутри карточки вверх ставит перед целью', () => {
    expect(ids(moveTask(tasks, 'd3', { assignee: 'Давид', overId: 'd1' })).slice(0, 3)).toEqual([
      'd3:Давид',
      'd1:Давид',
      'd2:Давид',
    ]);
  });

  it('в другую карточку меняет ответственного и ставит перед целью', () => {
    const next = moveTask(tasks, 'd2', { assignee: 'Анна', overId: 'a1' });
    expect(ids(next)).toEqual(['d1:Давид', 'd3:Давид', 'd2:Анна', 'a1:Анна']);
  });

  it('на саму карточку кладёт в конец', () => {
    const next = moveTask(tasks, 'a1', { assignee: 'Давид', overId: null });
    expect(ids(next).at(-1)).toBe('a1:Давид');
  });

  it('в общие задачи убирает ответственного', () => {
    const next = moveTask(tasks, 'a1', { assignee: null, overId: null });
    expect(next.find((t) => t.id === 'a1')?.assignee).toBeNull();
  });

  it('не меняет исходный массив', () => {
    const copy = [...tasks];
    moveTask(tasks, 'd1', { assignee: 'Анна', overId: null });
    expect(tasks).toEqual(copy);
  });
});

describe('orderByGroup', () => {
  it('держит карточки на местах, даже если человек остался без задач', () => {
    const moved = moveTask(tasks, 'a1', { assignee: 'Давид', overId: null });
    const order = ['Давид', 'Анна'];
    expect(groupByAssignee(moved, order).map((g) => [g.assignee, g.tasks.length])).toEqual([
      ['Давид', 4],
      ['Анна', 0],
    ]);
    expect(orderByGroup(moved, order).every((t) => t.assignee === 'Давид')).toBe(true);
  });
});
