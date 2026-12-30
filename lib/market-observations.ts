const MS_PER_DAY = 86_400_000;

const shiftUtcYmd = (ymd: string, deltaDays: number): string => {
  const [y, m, d] = ymd.split("-").map(Number);
  const ms = Date.UTC(y, m - 1, d) + deltaDays * MS_PER_DAY;
  return new Date(ms).toISOString().slice(0, 10);
};

/** Ignore upcoming session placeholders and unusable quotes from the feed. */
export const observedMarketBars = <T extends { time: number; close: number }>(
  bars: readonly T[],
  observedAtMs: number
): T[] =>
  bars.filter(
    (bar) =>
      Number.isFinite(bar.time) &&
      bar.time > 0 &&
      bar.time * 1000 <= observedAtMs &&
      Number.isFinite(bar.close) &&
      bar.close > 0
  );

/**
 * Keep bars within the inclusive `calendarDays` window ending on `endYmd`
 * (or the latest bar's date if omitted).
 */
export const filterBarsWithinCalendarDays = <T>(
  bars: readonly T[],
  toYmd: (bar: T) => string,
  calendarDays: number,
  endYmd?: string
): T[] => {
  if (bars.length === 0 || calendarDays <= 0) {
    return [];
  }
  const sorted = [...bars].toSorted((a, b) => toYmd(a).localeCompare(toYmd(b)));
  const lastBar = sorted.at(-1);
  if (lastBar === undefined) {
    return [];
  }
  const windowEnd = endYmd ?? toYmd(lastBar);
  const windowStart = shiftUtcYmd(windowEnd, -(calendarDays - 1));
  return sorted.filter((bar) => {
    const ymd = toYmd(bar);
    return ymd >= windowStart && ymd <= windowEnd;
  });
};
