import { mockOutput } from './mockData';
import type { LlmProvider } from './types';

export const createMockProvider = (delayMs = 1200): LlmProvider => ({
  async summarize(text) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    if (text.includes('[error]')) throw new Error('Mock provider failure');
    return mockOutput(text);
  },
});
