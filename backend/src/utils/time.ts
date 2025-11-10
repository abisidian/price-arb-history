import type { TimeFrame } from '../types/price';

const TIMEFRAME_IN_MS: Record<TimeFrame, number> = {
  '1m': 60_000,
  '5m': 5 * 60_000,
  '15m': 15 * 60_000,
  '1h': 60 * 60_000,
  '4h': 4 * 60 * 60_000,
  '1d': 24 * 60 * 60_000
};

export function timeframeToMs(timeframe: TimeFrame): number {
  return TIMEFRAME_IN_MS[timeframe];
}

export function clampTimeRange(
  timeframe: TimeFrame,
  startTime?: number,
  endTime?: number
): { startTime?: number; endTime?: number } {
  if (!startTime || !endTime) {
    return { startTime, endTime };
  }

  if (startTime > endTime) {
    return { startTime: endTime, endTime: startTime };
  }

  const minStep = timeframeToMs(timeframe);
  const alignedStart = startTime - (startTime % minStep);
  const alignedEnd = endTime - (endTime % minStep);

  return { startTime: alignedStart, endTime: alignedEnd };
}
