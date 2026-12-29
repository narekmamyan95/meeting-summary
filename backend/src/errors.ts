import { ERROR_MESSAGES, type ErrorCode } from '@meeting/shared';

const STATUS: Record<ErrorCode, number> = {
  EMPTY_TEXT: 400,
  TEXT_TOO_LONG: 413,
  INVALID_REQUEST: 400,
  RATE_LIMITED: 429,
  MODEL_ERROR: 502,
  TIMEOUT: 504,
  INTERNAL: 500,
};

export class AppError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    options?: ErrorOptions,
  ) {
    super(ERROR_MESSAGES[code], options);
    this.status = STATUS[code];
  }
}
