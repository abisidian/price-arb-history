import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { TTLCache } from '../src/services/cache';

describe('TTLCache', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('在TTL到期后清理数据', () => {
    const cache = new TTLCache<string, number>(100);
    cache.set('key', 1);

    expect(cache.get('key')).toBe(1);
    vi.advanceTimersByTime(120);
    expect(cache.get('key')).toBeUndefined();
  });

  it('超出容量时淘汰最早写入的数据', () => {
    const cache = new TTLCache<string, number>(1000, 2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);

    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBe(2);
    expect(cache.get('c')).toBe(3);
  });
});
