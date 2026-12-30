import { randomUUID } from 'node:crypto';
import { modelOutputSchema, type SummaryResponse } from '@meeting/shared';
import { APICallError, RetryError } from 'ai';
import { AppError } from '../errors';
import type { LlmProvider } from '../providers/types';

const isRateLimited = (error: unknown) => {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  return APICallError.isInstance(cause) && cause.statusCode === 429;
};

const errorCode = (cause: unknown, timedOut: boolean) => {
  if (timedOut) return 'TIMEOUT';
  return isRateLimited(cause) ? 'RATE_LIMITED' : 'MODEL_ERROR';
};

export const createSummaryService = (provider: LlmProvider, timeoutMs: number) => ({
  async summarize(text: string): Promise<SummaryResponse> {
    const signal = AbortSignal.timeout(timeoutMs);

    try {
      // validate the model output even when the provider promises structured output
      const output = modelOutputSchema.parse(await provider.summarize(text, signal));
      return {
        summary: output.summary,
        tasks: output.tasks.map((task) => ({ id: randomUUID(), ...task })),
      };
    } catch (cause) {
      throw new AppError(errorCode(cause, signal.aborted), { cause });
    }
  },
});

export type SummaryService = ReturnType<typeof createSummaryService>;
