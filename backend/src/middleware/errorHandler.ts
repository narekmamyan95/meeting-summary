import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors';

const toAppError = (error: unknown): AppError => {
  if (error instanceof AppError) return error;

  // Ошибки разбора тела запроса из express.json()
  const type = (error as { type?: string } | null)?.type;
  if (type === 'entity.too.large') return new AppError('TEXT_TOO_LONG');
  if (type === 'entity.parse.failed') return new AppError('INVALID_REQUEST');

  return new AppError('INTERNAL', { cause: error });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const appError = toAppError(error);

  // В лог идут только код и тип ошибки: ни текста встречи, ни ключей.
  if (appError.status >= 500) {
    const cause = appError.cause instanceof Error ? appError.cause.name : 'unknown';
    console.error(`[${appError.code}] ${cause}`);
  }

  res.status(appError.status).json({ error: { code: appError.code, message: appError.message } });
};
