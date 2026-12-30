import { TradingViewClient } from "@mathieuc/tradingview";

import {
  barTimeToExchangeDate,
  fetchIceDailyBarsFromTradingView,
} from "@/lib/tradingview-ice-gasoil";

const ICE_MONTH_LETTERS = [
  "F",
  "G",
  "H",
  "J",
  "K",
  "M",
  "N",
  "Q",
  "U",
  "V",
  "X",
  "Z",
] as const;
const FORWARD_MONTHS = 6;
/** TradingView throttles parallel sockets; stay at one session at a time with a small gap. */
const MS_BETWEEN_TV_REQUESTS = 450;

const delay = async function delay(ms: number): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<number>();
  setTimeout(() => {
    resolve(0);
  }, ms);
  await promise;
};

export interface IceUlsContractRow {
  contract_code: string;
  /** Exchange reference date of the latest observed daily bar. */
  quote_date: string;
  /** UTC `YYYY-MM-DD` (1. i leveringsmåneden) — til dato-styrt avgift i pumpeprismodellen. */
  duty_at_utc_ymd: string;
  contract_month: string;
  last_price: number;
  change: number;
  change_percent: number;
  open: number;
  high: number | null;
  low: number | null;
  previous: number;
  volume: number;
}

const addCalendarMonthsUTC = function addCalendarMonthsUTC(
  year: number,
  month0: number,
  delta: number
): { y: number; m: number } {
  const d = new Date(Date.UTC(year, month0 + delta, 1));
  return { m: d.getUTCMonth(), y: d.getUTCFullYear() };
};

const isBusinessDayUtc = function isBusinessDayUtc(dayOfWeek: number): boolean {
  return dayOfWeek !== 0 && dayOfWeek !== 6;
};

const subtractBusinessDaysUTC = function subtractBusinessDaysUTC(
  date: Date,
  businessDays: number
): Date {
  const result = new Date(date);
  let remaining = businessDays;

  while (remaining > 0) {
    result.setUTCDate(result.getUTCDate() - 1);
    if (isBusinessDayUtc(result.getUTCDay())) {
      remaining -= 1;
    }
  }

  return result;
};

const londonClockFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
  minute: "2-digit",
  month: "2-digit",
  second: "2-digit",
  timeZone: "Europe/London",
  year: "numeric",
});

const getLondonClockParts = function getLondonClockParts(now: Date): {
  year: number;
  month0: number;
  ymd: string;
  secondsIntoDay: number;
} {
  const parts = new Map(
    londonClockFormatter.formatToParts(now).map((p) => [p.type, p.value])
  );
  const year = Number(parts.get("year"));
  const month = parts.get("month") ?? "01";
  const day = parts.get("day") ?? "01";
  const hour = Number(parts.get("hour"));
  const minute = Number(parts.get("minute"));
  const second = Number(parts.get("second"));
  return {
    month0: Number(month) - 1,
    secondsIntoDay: hour * 3600 + minute * 60 + second,
    year,
    ymd: `${year}-${month}-${day}`,
  };
};

/** ICE Low Sulphur Gasoil ceases trading at 12:00 London time, 2 business days before the 14th. */
export const currentForwardStartOffset = function currentForwardStartOffset(
  now: Date
): number {
  const london = getLondonClockParts(now);
  const monthCeaseDate = subtractBusinessDaysUTC(
    new Date(Date.UTC(london.year, london.month0, 14, 12)),
    2
  );
  const ceaseYmd = monthCeaseDate.toISOString().slice(0, 10);

  if (london.ymd > ceaseYmd) {
    return 1;
  }
  if (london.ymd === ceaseYmd && london.secondsIntoDay > 12 * 3600) {
    return 1;
  }
  return 0;
};

const ulsTvSymbol = function ulsTvSymbol(year: number, month0: number): string {
  const letter = ICE_MONTH_LETTERS[month0];
  return `ICEEUR:ULS${letter}${year}`;
};

const formatContractMonthNb = function formatContractMonthNb(
  year: number,
  month0: number
): string {
  return new Date(Date.UTC(year, month0, 1)).toLocaleDateString("nb-NO", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  });
};

const round2 = function round2(n: number): number {
  return Math.round(n * 100) / 100;
};

const lastCloseForSymbol = async function lastCloseForSymbol(
  symbol: string,
  client: TradingViewClient
): Promise<{
  quoteDate: string;
  volume: number;
  dayHigh: number | null;
  dayLow: number | null;
  last: number;
  open: number;
  prev: number;
} | null> {
  try {
    const { bars } = await fetchIceDailyBarsFromTradingView({
      barCount: 8,
      client,
      hardTimeoutMs: 14_000,
      minBars: 2,
      settleMs: 900,
      symbol,
      timeoutMinBars: 2,
    });
    const sorted = [...bars].toSorted((a, b) => a.time - b.time);
    if (sorted.length < 2) {
      return null;
    }
    const lastBar = sorted.at(-1);
    const prevBar = sorted.at(-2);
    if (lastBar === undefined || prevBar === undefined) {
      return null;
    }
    const settle = lastBar.close;
    const hasHigh = Number.isFinite(lastBar.max) && lastBar.max > 0;
    const hasLow = Number.isFinite(lastBar.min) && lastBar.min > 0;
    const dayHigh =
      hasHigh && hasLow ? round2(Math.max(lastBar.max, lastBar.min)) : null;
    const dayLow =
      hasHigh && hasLow ? round2(Math.min(lastBar.max, lastBar.min)) : null;
    const o = Number.isFinite(lastBar.open) ? lastBar.open : settle;
    return {
      dayHigh,
      dayLow,
      last: settle,
      open: round2(o),
      prev: prevBar.close,
      quoteDate: barTimeToExchangeDate(lastBar.time),
      volume: lastBar.volume,
    };
  } catch {
    return null;
  }
};

export const fetchNextSixIceUlsMonthlyContracts =
  async function fetchNextSixIceUlsMonthlyContracts(
    now: Date = new Date()
  ): Promise<IceUlsContractRow[]> {
    const london = getLondonClockParts(now);
    const y0 = london.year;
    const m0 = london.month0;
    const startOffset = currentForwardStartOffset(now);
    const slots = Array.from({ length: FORWARD_MONTHS }, (_, i) =>
      addCalendarMonthsUTC(y0, m0, startOffset + i)
    );

    let sharedClient = new TradingViewClient();
    const getActiveClient = () => {
      if (sharedClient.isClosed) {
        sharedClient = new TradingViewClient();
      }
      return sharedClient;
    };

    try {
      // Recursion preserves sequential chart sessions and their throttling gap
      // while reusing one authenticated WebSocket connection across all six months.
      const collectSlot = async (
        index: number,
        rows: IceUlsContractRow[]
      ): Promise<IceUlsContractRow[]> => {
        const slot = slots[index];
        if (!slot) {
          return rows;
        }
        if (index > 0) {
          await delay(MS_BETWEEN_TV_REQUESTS);
        }
        const { y, m } = slot;
        const symbol = ulsTvSymbol(y, m);
        const closes = await lastCloseForSymbol(symbol, getActiveClient());
        if (closes) {
          const { dayHigh, dayLow, last, open, prev, quoteDate, volume } =
            closes;
          const change = last - prev;
          rows.push({
            change: round2(change),
            change_percent: prev === 0 ? 0 : round2((change / prev) * 100),
            contract_code: symbol.replace(/^ICEEUR:/u, ""),
            contract_month: formatContractMonthNb(y, m),
            duty_at_utc_ymd: `${y}-${String(m + 1).padStart(2, "0")}-01`,
            high: dayHigh,
            last_price: round2(last),
            low: dayLow,
            open,
            previous: round2(prev),
            quote_date: quoteDate,
            volume,
          });
        }
        return collectSlot(index + 1, rows);
      };
      return await collectSlot(0, []);
    } finally {
      try {
        await sharedClient.close();
      } catch {
        /* ignore */
      }
    }
  };
