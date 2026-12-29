import { z } from 'zod';
import { ERROR_CODES, ERROR_MESSAGES } from './errors';

export const MAX_TEXT_LENGTH = 100_000;

export const summaryRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, ERROR_MESSAGES.EMPTY_TEXT)
    .max(MAX_TEXT_LENGTH, ERROR_MESSAGES.TEXT_TOO_LONG),
});

/** Пустая строка и «нет» от модели означают одно и то же: значение не названо. */
const optionalText = z
  .string()
  .nullable()
  .transform((value) => value?.trim() || null);

/** То, что должна вернуть модель (без id). */
export const modelOutputSchema = z.object({
  summary: z.string().trim().min(1),
  tasks: z.array(
    z.object({
      title: z.string().trim().min(1),
      assignee: optionalText,
      deadline: optionalText,
    }),
  ),
});

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  assignee: z.string().nullable(),
  deadline: z.string().nullable(),
});

export const summaryResponseSchema = z.object({
  summary: z.string(),
  tasks: z.array(taskSchema),
});

export const errorResponseSchema = z.object({
  error: z.object({ code: z.enum(ERROR_CODES), message: z.string() }),
});

export type ModelOutput = z.infer<typeof modelOutputSchema>;
export type Task = z.infer<typeof taskSchema>;
export type SummaryResponse = z.infer<typeof summaryResponseSchema>;
