import { z } from 'zod';

const envSchema = z.object({
  LLM_PROVIDER: z.enum(['mock', 'gemini', 'openai', 'anthropic', 'deepseek']).default('mock'),
  LLM_MODEL: z.string().optional(),
  OPENAI_BASE_URL: z.url().default('https://api.openai.com/v1'),
  OPENAI_STRUCTURED_OUTPUTS: z.stringbool().default(false),
  LLM_FALLBACK_MODELS: z
    .string()
    .default('')
    .transform((value) =>
      value
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  GEMINI_THINKING_LEVEL: z.enum(['low', 'medium', 'high']).default('low'),
  OPENAI_REASONING_EFFORT: z
    .enum(['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'])
    .optional()
    .or(z.literal('').transform(() => undefined)),
  PORT: z.coerce.number().int().positive().default(3001),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(10),
  LLM_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
});

export type Config = z.infer<typeof envSchema>;

export const loadConfig = (env: NodeJS.ProcessEnv = process.env): Config => envSchema.parse(env);
