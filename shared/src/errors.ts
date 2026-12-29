export const ERROR_CODES = [
  'EMPTY_TEXT',
  'TEXT_TOO_LONG',
  'INVALID_REQUEST',
  'RATE_LIMITED',
  'MODEL_ERROR',
  'TIMEOUT',
  'INTERNAL',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  EMPTY_TEXT: 'Сначала вставьте текст встречи',
  TEXT_TOO_LONG: 'Текст слишком длинный. Разделите встречу на части.',
  INVALID_REQUEST: 'Некорректный запрос.',
  RATE_LIMITED: 'Слишком много запросов. Подождите минуту и повторите.',
  MODEL_ERROR: 'Модель не смогла обработать текст. Попробуйте ещё раз.',
  TIMEOUT: 'Сервер не ответил вовремя. Попробуйте ещё раз.',
  INTERNAL: 'Что-то пошло не так. Попробуйте ещё раз.',
};
