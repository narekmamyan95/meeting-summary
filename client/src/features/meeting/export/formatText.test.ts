import type { Task } from '@meeting/shared';
import { describe, expect, it } from 'vitest';
import { formatText } from './formatText';

const task = (id: string, assignee: string | null, deadline: string | null = null): Task => ({
  id,
  title: `Задача ${id}`,
  assignee,
  deadline,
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
