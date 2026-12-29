import { anthropic } from '@ai-sdk/anthropic';
import { deepseek } from '@ai-sdk/deepseek';
import { google } from '@ai-sdk/google';
import type { LanguageModel } from 'ai';
import type { Config } from '../config';
import { createAiSdkProvider } from './aiSdk';
import { createMockProvider } from './mock';
import type { LlmProvider } from './types';

type RealProvider = Exclude<Config['LLM_PROVIDER'], 'mock'>;

const MODELS: Record<
  RealProvider,
  { keyName: string; defaultModel: string; create: (id: string) => LanguageModel }
> = {
  gemini: {
    keyName: 'GOOGLE_GENERATIVE_AI_API_KEY',
    defaultModel: 'gemini-3.5-flash',
    create: (id) => google(id),
  },
  anthropic: {
    keyName: 'ANTHROPIC_API_KEY',
    defaultModel: 'claude-haiku-5-5',
    create: (id) => anthropic(id),
  },
  deepseek: {
    keyName: 'DEEPSEEK_API_KEY',
    defaultModel: 'deepseek-flash',
    create: (id) => deepseek(id),
  },
};

export const createProvider = (config: Config): LlmProvider => {
  if (config.LLM_PROVIDER === 'mock') return createMockProvider();

  const { keyName, defaultModel, create } = MODELS[config.LLM_PROVIDER];
  if (!process.env[keyName]) {
    throw new Error(`Для LLM_PROVIDER=${config.LLM_PROVIDER} нужен ${keyName} в backend/.env`);
  }
  return createAiSdkProvider(create(config.LLM_MODEL || defaultModel));
};
