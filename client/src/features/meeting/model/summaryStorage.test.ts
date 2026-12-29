import { describe, expect, it } from 'vitest';
import { createSummaryStorage, type SavedSummary } from './summaryStorage';

const summary: SavedSummary = {
  text: 'Давид: сделаю вёрстку',
  result: {
    summary: 'Итог',
    tasks: [{ id: '1', title: 'Вёрстка', assignee: 'Давид', deadline: null }],
  },
};

const memoryStorage = (options: { fullAfter?: number } = {}) => {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (options.fullAfter !== undefined && value.length > options.fullAfter) {
        throw new DOMException('quota', 'QuotaExceededError');
      }
      items.set(key, value);
    },
    removeItem: (key: string) => void items.delete(key),
  };
};

describe('summaryStorage', () => {
  it('returns what was saved', () => {
    const storage = createSummaryStorage(memoryStorage());
    expect(storage.save(summary)).toBe(true);
    expect(storage.load()).toEqual(summary);
  });

  it('does not break when the data does not fit, and leaves nothing behind', () => {
    const backend = memoryStorage({ fullAfter: 10 });
    backend.items.set('meeting-summary:last-result', JSON.stringify(summary));
    const storage = createSummaryStorage(backend);
    expect(storage.save(summary)).toBe(false);
    expect(storage.load()).toBeNull();
  });

  it('ignores and removes broken or outdated data', () => {
    for (const raw of ['{not json', JSON.stringify({ text: 'x', result: { tasks: 'no' } })]) {
      const backend = memoryStorage();
      backend.items.set('meeting-summary:last-result', raw);
      expect(createSummaryStorage(backend).load()).toBeNull();
      expect(backend.items.size).toBe(0);
    }
  });

  it('works without storage at all', () => {
    const storage = createSummaryStorage(undefined);
    expect(storage.save(summary)).toBe(false);
    expect(storage.load()).toBeNull();
  });
});
