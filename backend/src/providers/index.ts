import { anthropic } from '@ai-sdk/anthropic';
import { deepseek } from '@ai-sdk/deepseek';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { SharedV4ProviderOptions } from '@ai-sdk/provider';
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
  options?: (config: Config, model: string) => SharedV4ProviderOptions | undefined;
}

const MODELS: Record<RealProvider, ModelSource> = {
  gemini: {
    keyName: 'GEMINI_API_KEY',
    defaultModel: 'gemini-3.8-flash',
    create: (id) => createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY })(id),
    // long thinking makes Gemini miss the request timeout on a long meeting
    options: ({ GEMINI_THINKING_LEVEL }) => ({
      google: { thinkingConfig: { thinkingLevel: GEMINI_THINKING_LEVEL } },
    }),
  },
  openai: {
    keyName: 'OPENAI_API_KEY',
    create: (id, config) =>
      createOpenAICompatible({
        name: 'openai',
        baseURL: config.OPENAI_BASE_URL,
        apiKey: process.env.OPENAI_API_KEY,
        supportsStructuredOutputs: config.OPENAI_STRUCTURED_OUTPUTS,
      }).chatModel(id),
    options: ({ LLM_FALLBACK_MODELS, OPENAI_REASONING_EFFORT }, model) => {
      const body = {
        // OpenRouter tries these models in order when one is rate limited or down
        ...(LLM_FALLBACK_MODELS.length > 0 && { models: [model, ...LLM_FALLBACK_MODELS] }),
        // OpenRouter reads the effort from a nested reasoning object
        ...(OPENAI_REASONING_EFFORT && { reasoning: { effort: OPENAI_REASONING_EFFORT } }),
      };
      return Object.keys(body).length > 0 ? { openai: body } : undefined;
    },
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

  const { keyName, defaultModel, create, options } = MODELS[config.LLM_PROVIDER];
  if (!process.env[keyName]) {
    throw new Error(`LLM_PROVIDER=${config.LLM_PROVIDER} needs ${keyName} in backend/.env`);
  }

  const model = config.LLM_MODEL || defaultModel;
  if (!model) {
    throw new Error(`LLM_PROVIDER=${config.LLM_PROVIDER} needs LLM_MODEL in backend/.env`);
  }
  return createAiSdkProvider(create(model, config), options?.(config, model));
};
