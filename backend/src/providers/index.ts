import { anthropic } from '@ai-sdk/anthropic';
import { deepseek } from '@ai-sdk/deepseek';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { LanguageModel } from 'ai';
import type { Config } from '../config';
import { createAiSdkProvider } from './aiSdk';
import { createMockProvider } from './mock';
import type { LlmProvider } from './types';

type RealProvider = Exclude<Config['LLM_PROVIDER'], 'mock'>;

interface ModelSource {
  keyName: string;
  defaultModel?: string;
  create: (id: string, config: Config) => LanguageModel;
}

const MODELS: Record<RealProvider, ModelSource> = {
  openai: {
    keyName: 'OPENAI_API_KEY',
    create: (id, config) =>
      createOpenAICompatible({
        name: 'openai',
        baseURL: config.OPENAI_BASE_URL,
        apiKey: process.env.OPENAI_API_KEY,
        supportsStructuredOutputs: config.OPENAI_STRUCTURED_OUTPUTS,
      }).chatModel(id),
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
    throw new Error(`LLM_PROVIDER=${config.LLM_PROVIDER} needs ${keyName} in backend/.env`);
  }

  const model = config.LLM_MODEL || defaultModel;
  if (!model) {
    throw new Error(`LLM_PROVIDER=${config.LLM_PROVIDER} needs LLM_MODEL in backend/.env`);
  }
  return createAiSdkProvider(create(model, config));
};
