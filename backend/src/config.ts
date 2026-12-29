import { z } from 'zod';

const envSchema = z.object({
  LLM_PROVIDER: z.enum(['mock', 'gemini', 'anthropic', 'deepseek']).default('mock'),
  LLM_MODEL: z.string().optional(),
  PORT: z.coerce.number().int().positive().default(3001),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(10),
  LLM_TIMEOUT_MS: z.coerce.number().int().positive().default(40_000),
});

export type Config = z.infer<typeof envSchema>;

/** Неверная настройка останавливает сервер сразу при запуске, а не на первом запросе. */
export const loadConfig = (env: NodeJS.ProcessEnv = process.env): Config => envSchema.parse(env);
