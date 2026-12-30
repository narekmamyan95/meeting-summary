import {
  ERROR_MESSAGES,
  errorResponseSchema,
  summaryResponseSchema,
  type ErrorCode,
  type SummaryResponse,
} from '@meeting/shared';

const TIMEOUT_MS = 70_000;

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string = ERROR_MESSAGES[code],
  ) {
    super(message);
  }
}

export async function requestSummary(text: string, signal: AbortSignal): Promise<SummaryResponse> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);

  try {
    const response = await fetch('/api/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.any([signal, timeout]),
    });
    const body: unknown = await response.json();

    if (!response.ok) {
      const { error } = errorResponseSchema.parse(body);
      throw new ApiError(error.code, error.message);
    }
    return summaryResponseSchema.parse(body);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(timeout.aborted ? 'TIMEOUT' : 'INTERNAL');
  }
}
