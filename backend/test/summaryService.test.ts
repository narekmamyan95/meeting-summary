import { APICallError } from 'ai';
import { describe, expect, it } from 'vitest';
import { AppError } from '../src/errors';
import { createSummaryService } from '../src/services/summaryService';

const failingWith = (statusCode: number) =>
  createSummaryService(
    {
      summarize: async () => {
        throw new APICallError({
          message: 'error',
          url: 'https://example.test',
          requestBodyValues: {},
          statusCode,
          isRetryable: false,
        });
      },
    },
    1000,
  );

const errorOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return error as AppError;
  }
  throw new Error('expected a failure');
};

describe('summaryService', () => {
  it('tells the user to wait when the model provider is rate limited', async () => {
    const error = await errorOf(failingWith(429).summarize('текст'));
    expect(error.code).toBe('RATE_LIMITED');
    expect(error.status).toBe(429);
  });

  it('reports other provider failures as a model error', async () => {
    expect((await errorOf(failingWith(404).summarize('текст'))).code).toBe('MODEL_ERROR');
  });
});
