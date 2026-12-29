import type { LlmProvider } from './types';

/**
 * Ответ-пример без обращения к модели: для разработки и демонстрации без ключа.
 * Метки [error] и [no-tasks] в тексте позволяют показать ошибку и пустой список.
 */
export const createMockProvider = (delayMs = 1200): LlmProvider => ({
  async summarize(text) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    if (text.includes('[error]')) throw new Error('Mock provider failure');

    return {
      summary: 'Запуск новой страницы переносим на 15 января. Аналитику подключим после запуска.',
      tasks: text.includes('[no-tasks]')
        ? []
        : [
            { title: 'Закончить вёрстку страницы', assignee: 'Давид', deadline: 'до 8 января' },
            { title: 'Подготовить тексты для главной', assignee: 'Анна', deadline: null },
            { title: 'Проверить форму оплаты на телефонах', assignee: null, deadline: null },
          ],
    };
  },
});
