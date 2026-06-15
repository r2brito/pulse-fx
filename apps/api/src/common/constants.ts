export const DEFAULT_USER_KEY = 'default';

export type HistoryRange = '1y' | '5y' | 'max';

export function resolveRangeStart(range: HistoryRange): Date | null {
  const now = new Date();

  if (range === 'max') {
    return null;
  }

  const start = new Date(now);

  if (range === '1y') {
    start.setUTCFullYear(now.getUTCFullYear() - 1);
  }

  if (range === '5y') {
    start.setUTCFullYear(now.getUTCFullYear() - 5);
  }

  return start;
}
