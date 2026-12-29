import { mockOutput } from './mockData';
import type { LlmProvider } from './types';

/**
 * Ответ-пример без обращения к модели: для разработки и демонстрации без ключа.
 * Метки в тексте меняют ответ: [error], [no-tasks], [few].
 */
export const createMockProvider = (delayMs = 1200): LlmProvider => ({
  async summarize(text) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    if (text.includes('[error]')) throw new Error('Mock provider failure');
    return mockOutput(text);
  },
});
