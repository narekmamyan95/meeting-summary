import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../src/config';
import { createProvider } from '../src/providers';

const modelAnswer = {
  summary: 'Запуск переносим на 15 января.',
  tasks: [{ title: 'Закончить вёрстку', assignee: 'Давид', deadline: 'до 8 января' }],
};

const chatCompletion = (content: string) =>
  new Response(
    JSON.stringify({
      id: 'chatcmpl-1',
      object: 'chat.completion',
      created: 0,
      model: 'test-model',
      choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
    }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  );

const stubModel = (content = JSON.stringify(modelAnswer)) => {
  vi.stubEnv('OPENAI_API_KEY', 'test-key');
  const fetchMock = vi.fn(async () => chatCompletion(content));
  vi.stubGlobal('fetch', fetchMock);
  return () => fetchMock.mock.calls[0] as unknown as [string, RequestInit];
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('createProvider', () => {
  it('needs the key of the chosen provider', () => {
    vi.stubEnv('OPENAI_API_KEY', '');
    const config = loadConfig({ LLM_PROVIDER: 'openai', LLM_MODEL: 'x' });
    expect(() => createProvider(config)).toThrow('OPENAI_API_KEY');
  });

  it('needs a model id for an OpenAI-compatible API', () => {
    vi.stubEnv('OPENAI_API_KEY', 'test-key');
    expect(() => createProvider(loadConfig({ LLM_PROVIDER: 'openai' }))).toThrow('LLM_MODEL');
  });

  it('calls the configured OpenAI-compatible API and reads the answer', async () => {
    const request = stubModel();
    const provider = createProvider(
      loadConfig({
        LLM_PROVIDER: 'openai',
        LLM_MODEL: 'deepseek/deepseek-chat:free',
        OPENAI_BASE_URL: 'https://openrouter.ai/api/v1',
      }),
    );

    const result = await provider.summarize('Давид: сделаю вёрстку', new AbortController().signal);

    const [url, init] = request();
    expect(result).toEqual(modelAnswer);
    expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(new Headers(init.headers).get('authorization')).toBe('Bearer test-key');
    expect(JSON.parse(String(init.body)).model).toBe('deepseek/deepseek-chat:free');
  });

  it('sends the JSON schema only when structured outputs are on', async () => {
    const request = stubModel();
    const config = loadConfig({
      LLM_PROVIDER: 'openai',
      LLM_MODEL: 'gpt-test',
      OPENAI_STRUCTURED_OUTPUTS: 'true',
    });

    await createProvider(config).summarize('текст', new AbortController().signal);

    const [, init] = request();
    expect(JSON.parse(String(init.body)).response_format.type).toBe('json_schema');
  });

  it('reads JSON that the model wrapped in a markdown code fence', async () => {
    stubModel('```json\n' + JSON.stringify(modelAnswer) + '\n```');
    const config = loadConfig({ LLM_PROVIDER: 'openai', LLM_MODEL: 'm' });

    const result = await createProvider(config).summarize('текст', new AbortController().signal);

    expect(result).toEqual(modelAnswer);
  });

  it('sends the reasoning effort in the shape OpenRouter expects', async () => {
    const request = stubModel();
    const config = loadConfig({
      LLM_PROVIDER: 'openai',
      LLM_MODEL: 'z-ai/glm-5.3:free',
      OPENAI_REASONING_EFFORT: 'low',
    });

    await createProvider(config).summarize('текст', new AbortController().signal);

    const body = JSON.parse(String(request()[1].body));
    expect(body.reasoning).toEqual({ effort: 'low' });
    expect(body.reasoning_effort).toBeUndefined();
  });

  it('sends no reasoning field when the effort is empty', async () => {
    const request = stubModel();
    const config = loadConfig({
      LLM_PROVIDER: 'openai',
      LLM_MODEL: 'm',
      OPENAI_REASONING_EFFORT: '',
    });

    await createProvider(config).summarize('текст', new AbortController().signal);

    expect(JSON.parse(String(request()[1].body)).reasoning).toBeUndefined();
  });

  it('lists fallback models so OpenRouter can switch when one is busy', async () => {
    const request = stubModel();
    const config = loadConfig({
      LLM_PROVIDER: 'openai',
      LLM_MODEL: 'z-ai/glm-5.3:free',
      LLM_FALLBACK_MODELS: ' google/gemma-4-26b-a4b-it:free , ',
    });

    await createProvider(config).summarize('текст', new AbortController().signal);

    expect(JSON.parse(String(request()[1].body)).models).toEqual([
      'z-ai/glm-5.3:free',
      'google/gemma-4-26b-a4b-it:free',
    ]);
  });

  it('calls Gemini with the key from GEMINI_API_KEY and the default model', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'gemini-key');
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: { role: 'model', parts: [{ text: JSON.stringify(modelAnswer) }] },
                finishReason: 'STOP',
              },
            ],
            usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const provider = createProvider(loadConfig({ LLM_PROVIDER: 'gemini' }));
    const result = await provider.summarize('текст', new AbortController().signal);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(result).toEqual(modelAnswer);
    expect(url).toContain('models/gemini-3.8-flash:generateContent');
    expect(new Headers(init.headers).get('x-goog-api-key')).toBe('gemini-key');
    expect(JSON.parse(String(init.body)).generationConfig.thinkingConfig).toEqual({
      thinkingLevel: 'low',
    });
  });

  it('needs GEMINI_API_KEY for Gemini', () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    expect(() => createProvider(loadConfig({ LLM_PROVIDER: 'gemini' }))).toThrow('GEMINI_API_KEY');
  });

  it('calls Anthropic with the default Haiku model and reads the answer', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'anthropic-key');
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            id: 'msg_1',
            type: 'message',
            role: 'assistant',
            model: 'claude-haiku-5-5',
            content: [{ type: 'text', text: JSON.stringify(modelAnswer) }],
            stop_reason: 'end_turn',
            stop_sequence: null,
            usage: { input_tokens: 1, output_tokens: 1 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const provider = createProvider(loadConfig({ LLM_PROVIDER: 'anthropic' }));
    const result = await provider.summarize('текст', new AbortController().signal);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(result).toEqual(modelAnswer);
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(new Headers(init.headers).get('x-api-key')).toBe('anthropic-key');
    expect(body.model).toBe('claude-haiku-5-5');
    expect(JSON.stringify(body.messages)).toContain('<transcript>');
  });

  it('calls DeepSeek with the default flash model and reads the answer', async () => {
    vi.stubEnv('DEEPSEEK_API_KEY', 'deepseek-key');
    const fetchMock = vi.fn(async () => chatCompletion(JSON.stringify(modelAnswer)));
    vi.stubGlobal('fetch', fetchMock);

    const provider = createProvider(loadConfig({ LLM_PROVIDER: 'deepseek' }));
    const result = await provider.summarize('текст', new AbortController().signal);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(result).toEqual(modelAnswer);
    expect(url).toBe('https://api.deepseek.com/chat/completions');
    expect(JSON.parse(String(init.body)).model).toBe('deepseek-flash');
  });
});
