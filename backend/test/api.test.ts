import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import { createMockProvider } from '../src/providers/mock';
import type { LlmProvider } from '../src/providers/types';

const setup = (provider: LlmProvider = createMockProvider(0), env: NodeJS.ProcessEnv = {}) =>
  createApp(loadConfig(env), provider);

const post = (app: ReturnType<typeof setup>, body: object) =>
  request(app).post('/api/summary').send(body);

describe('POST /api/summary', () => {
  it('возвращает резюме и задачи с уникальными id', async () => {
    const res = await post(setup(), { text: '[few] Давид: сделаю' });
    expect(res.status).toBe(200);
    expect(new Set(res.body.tasks.map((t: { id: string }) => t.id)).size).toBe(3);
  });

  it.each(['', '   \n '])('не вызывает модель для пустого текста %j', async (text) => {
    const provider = { summarize: vi.fn() };
    const res = await post(setup(provider), { text });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EMPTY_TEXT');
    expect(provider.summarize).not.toHaveBeenCalled();
  });

  it('отклоняет слишком длинный текст', async () => {
    const res = await post(setup(), { text: 'а'.repeat(100_001) });
    expect(res.status).toBe(413);
  });

  it('отвечает 502, если модель вернула неверную структуру', async () => {
    const provider = { summarize: async () => ({ summary: '' }) } as unknown as LlmProvider;
    const res = await post(setup(provider), { text: 'текст' });
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('MODEL_ERROR');
  });

  it('отвечает 504 по таймауту', async () => {
    const provider: LlmProvider = {
      summarize: (_text, signal) =>
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))),
    };
    const res = await post(setup(provider, { LLM_TIMEOUT_MS: '20' }), { text: 'текст' });
    expect(res.status).toBe(504);
  });

  it('ограничивает число запросов', async () => {
    const app = setup(createMockProvider(0), { RATE_LIMIT_PER_MINUTE: '1' });
    await post(app, { text: 'раз' });
    const res = await post(app, { text: 'два' });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
  });
});
