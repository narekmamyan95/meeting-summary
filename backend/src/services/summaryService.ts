import { randomUUID } from 'node:crypto';
import { modelOutputSchema, type SummaryResponse } from '@meeting/shared';
import { AppError } from '../errors';
import type { LlmProvider } from '../providers/types';

export const createSummaryService = (provider: LlmProvider, timeoutMs: number) => ({
  async summarize(text: string): Promise<SummaryResponse> {
    const signal = AbortSignal.timeout(timeoutMs);

    try {
      // Ответ модели проверяется всегда, даже если провайдер обещает нужный формат.
      const output = modelOutputSchema.parse(await provider.summarize(text, signal));
      return {
        summary: output.summary,
        tasks: output.tasks.map((task) => ({ id: randomUUID(), ...task })),
      };
    } catch (cause) {
      throw new AppError(signal.aborted ? 'TIMEOUT' : 'MODEL_ERROR', { cause });
    }
  },
});

export type SummaryService = ReturnType<typeof createSummaryService>;
