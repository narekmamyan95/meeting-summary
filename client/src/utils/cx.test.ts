import { describe, expect, it } from 'vitest';
import { cx } from './cx';

describe('cx', () => {
  it('keeps only truthy class names', () => {
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b');
  });
});
