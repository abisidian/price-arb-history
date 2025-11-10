import { describe, expect, it } from 'vitest';
import { clampTimeRange, timeframeToMs } from '../src/utils/time';

describe('time utilities', () => {
  it('转换时间粒度为毫秒', () => {
    expect(timeframeToMs('1m')).toBe(60000);
    expect(timeframeToMs('1h')).toBe(3600000);
  });

  it('对齐并校正时间范围', () => {
    const { startTime, endTime } = clampTimeRange('5m', 100, 1000);
    expect(startTime).toBe(0);
    expect(endTime).toBe(1000 - (1000 % 300000)); // 1000 对 5m -> 0
  });

  it('当起始时间大于结束时间时自动交换', () => {
    const result = clampTimeRange('1m', 2000, 1000);
    expect(result.startTime).toBe(1000);
    expect(result.endTime).toBe(2000);
  });
});
