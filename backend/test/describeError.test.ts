import { APICallError } from 'ai';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { describeError } from '../src/middleware/describeError';

describe('describeError', () => {
  it('shows the status and the provider message, not the request', () => {
    const error = new APICallError({
      message: 'Not Found',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      requestBodyValues: { messages: [{ content: 'секретная расшифровка' }] },
      statusCode: 404,
      responseBody: JSON.stringify({ error: { message: 'No endpoints found for this model' } }),
      isRetryable: false,
    });

    const line = describeError(error);

    expect(line).toBe('APICallError status=404: No endpoints found for this model');
    expect(line).not.toContain('секретная');
  });

  it('names the fields that do not match the schema', () => {
    const result = z.object({ summary: z.string() }).safeParse({ summary: 1 });
    expect(describeError(result.error)).toContain('summary');
  });

  it('handles values that are not errors', () => {
    expect(describeError('boom')).toBe('unknown');
  });

  it('names the upstream provider behind an OpenRouter error', () => {
    const error = new APICallError({
      message: 'Too Many Requests',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      requestBodyValues: {},
      statusCode: 429,
      responseBody: JSON.stringify({
        error: {
          message: 'Provider returned error',
          metadata: { provider_name: 'Decart', raw: 'rate limited upstream' },
        },
      }),
      isRetryable: true,
    });

    expect(describeError(error)).toBe(
      'APICallError status=429: Provider returned error | provider=Decart | rate limited upstream',
    );
  });
});
