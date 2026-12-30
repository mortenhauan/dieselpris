import {
  isoDateToUtcNoonMs,
  monthStartTimestampsUtc,
} from "@/lib/chart-time-axis";
import { DIESEL_LITERS_PER_METRIC_TON } from "@/lib/diesel-prices-payload";
import type {
  BrentHistoricalRow,
  DieselPricesHistoricalRow,
} from "@/lib/diesel-prices-payload";
import { expandHistoricalTradingToCalendarDays } from "@/lib/expand-historical-to-calendar-days";
import type { ExpandedHistoricalRow } from "@/lib/expand-historical-to-calendar-days";
import type { IceUlsContractRow } from "@/lib/ice-uls-forward-contracts";
import { pumpPriceComponents } from "@/lib/pump-price-model";
import type { PumpPriceLayerKey } from "@/lib/pump-price-model";
import type { RegionId } from "@/lib/regional-price-model";

const Y_STEP_KR = 5;
const LOG_AXIS_TICK_STEPS = 5;

export type StackedPriceRow = ExpandedHistoricalRow &
  Record<PumpPriceLayerKey, number> & {
    timeMs: number;
    total: number;
  };

export interface PriceChartSeries {
  stackedData: StackedPriceRow[];
  monthTicks: number[];
  yTicks: number[];
  yDomain: [number, number];
  spanYears: boolean;
  latestObservedDate: string | null;
  ninetyDayAvgPumpNok: number | null;
  weeklyPumpDeltaNok: number | null;
}

export type StackedFuturesRow = {
  contract_code: string;
  quote_date: string;
  contract_month: string;
  timeMs: number;
  price: number;
  price_nok_liter: number;
  session_pump_low: number | null;
  session_pump_high: number | null;
  deltaFromFirst: number;
} & Record<PumpPriceLayerKey, number> & { total: number };

export interface FuturesChartSeries {
  stackedData: StackedFuturesRow[];
  monthTicks: number[];
  yTicks: number[];
  yDomain: [number, number];
  hasMonthsAfter2027: boolean;
  forwardDirection: {
    firstMonth: string;
    lastMonth: string;
    diffNok: number;
  } | null;
}

export interface BrentComparisonPoint {
  date: string;
  timeMs: number;
  brent_nok_bbl: number;
  brent_usd_bbl: number;
  gasoil_nok_mt: number;
  gasoil_usd_mt: number;
  gasoil_pct: number;
  brent_pct: number;
}

export interface BrentComparisonSeries {
  points: BrentComparisonPoint[];
  monthTicks: number[];
  spanYears: boolean;
  gasoilDomain: [number, number];
  brentDomain: [number, number];
  gasoilTicks: number[];
  brentTicks: number[];
}

const yScaleFromTotals = function yScaleFromTotals(totals: number[]): {
  yTicks: number[];
  yDomain: [number, number];
} {
  if (totals.length === 0) {
    return { yDomain: [0, 30], yTicks: [0, 5, 10, 15, 20, 25, 30] };
  }
  const maxP = Math.max(...totals);
  const last = Math.max(Y_STEP_KR, Math.ceil(maxP / Y_STEP_KR) * Y_STEP_KR);

  const yTicks: number[] = [];
  for (let v = 0; v <= last; v += Y_STEP_KR) {
    yTicks.push(v);
  }
  return { yDomain: [0, last], yTicks };
};

export const buildPriceChartSeries = function buildPriceChartSeries(
  historical: readonly DieselPricesHistoricalRow[],
  regionId: RegionId,
  currentPumpTotal: number | null
): PriceChartSeries {
  if (historical.length === 0) {
    return {
      latestObservedDate: null,
      monthTicks: [],
      ninetyDayAvgPumpNok: null,
      spanYears: false,
      stackedData: [],
      weeklyPumpDeltaNok: null,
      yDomain: [0, 30],
      yTicks: [0, 5, 10, 15, 20, 25, 30],
    };
  }

  const daily = expandHistoricalTradingToCalendarDays(historical);
  if (daily.length === 0) {
    return {
      latestObservedDate: null,
      monthTicks: [],
      ninetyDayAvgPumpNok: null,
      spanYears: false,
      stackedData: [],
      weeklyPumpDeltaNok: null,
      yDomain: [0, 30],
      yTicks: [0, 5, 10, 15, 20, 25, 30],
    };
  }

  let sum = 0;
  const stackedData: StackedPriceRow[] = [];
  const totals: number[] = [];

  for (const row of daily) {
    const parts = pumpPriceComponents(row.price_nok_liter, regionId, row.date);
    sum += parts.total;
    totals.push(parts.total);
    stackedData.push({
      ...row,
      co2: parts.co2,
      distribution: parts.distribution,
      mva: parts.mva,
      raw: parts.raw,
      timeMs: isoDateToUtcNoonMs(row.date),
      total: parts.total,
      veibruks: parts.veibruks,
    });
  }

  const [first] = stackedData;
  const last = stackedData.at(-1);
  const weekAgoRow = stackedData.length >= 8 ? stackedData.at(-8) : undefined;
  const weeklyPumpDeltaNok =
    weekAgoRow !== undefined && currentPumpTotal !== null
      ? currentPumpTotal - weekAgoRow.total
      : null;

  const monthTicks =
    first !== undefined && last !== undefined
      ? monthStartTimestampsUtc(first.timeMs, last.timeMs)
      : [];
  const { yDomain, yTicks } = yScaleFromTotals(totals);
  const spanYears =
    (first?.date.slice(0, 4) ?? "") !== (last?.date.slice(0, 4) ?? "");

  return {
    latestObservedDate: last?.quote_date ?? null,
    monthTicks,
    ninetyDayAvgPumpNok: sum / stackedData.length,
    spanYears,
    stackedData,
    weeklyPumpDeltaNok,
    yDomain,
    yTicks,
  };
};

export const buildFuturesChartSeries = function buildFuturesChartSeries(
  contracts: readonly IceUlsContractRow[],
  exchangeRate: number | null,
  regionId: RegionId
): FuturesChartSeries | null {
  if (exchangeRate === null || contracts.length === 0) {
    return null;
  }

  const stackedData: StackedFuturesRow[] = contracts.map((c) => {
    const price_nok_liter =
      Math.round(
        ((c.last_price * exchangeRate) / DIESEL_LITERS_PER_METRIC_TON) * 100
      ) / 100;
    const parts = pumpPriceComponents(
      price_nok_liter,
      regionId,
      c.duty_at_utc_ymd
    );

    let session_pump_low: number | null = null;
    let session_pump_high: number | null = null;
    if (c.low !== null && c.high !== null) {
      const rawLowNokLiter =
        Math.round(
          ((c.low * exchangeRate) / DIESEL_LITERS_PER_METRIC_TON) * 100
        ) / 100;
      const rawHighNokLiter =
        Math.round(
          ((c.high * exchangeRate) / DIESEL_LITERS_PER_METRIC_TON) * 100
        ) / 100;
      const partsLow = pumpPriceComponents(
        rawLowNokLiter,
        regionId,
        c.duty_at_utc_ymd
      );
      const partsHigh = pumpPriceComponents(
        rawHighNokLiter,
        regionId,
        c.duty_at_utc_ymd
      );
      session_pump_low = Math.min(partsLow.total, partsHigh.total);
      session_pump_high = Math.max(partsLow.total, partsHigh.total);
    }

    return {
      co2: parts.co2,
      contract_code: c.contract_code,
      contract_month: c.contract_month,
      deltaFromFirst: 0,
      distribution: parts.distribution,
      mva: parts.mva,
      price: c.last_price,
      price_nok_liter,
      quote_date: c.quote_date,
      raw: parts.raw,
      session_pump_high,
      session_pump_low,
      timeMs: isoDateToUtcNoonMs(c.duty_at_utc_ymd),
      total: parts.total,
      veibruks: parts.veibruks,
    };
  });

  const [first] = stackedData;
  const last = stackedData.at(-1);
  const firstTotal = first?.total ?? 0;
  for (const row of stackedData) {
    row.deltaFromFirst = row.total - firstTotal;
  }

  const { yDomain, yTicks } = yScaleFromTotals(stackedData.map((d) => d.total));
  const monthTicks = stackedData.map((r) => r.timeMs);
  const hasMonthsAfter2027 = contracts.some(
    (contract) => contract.duty_at_utc_ymd >= "2028-01-01"
  );
  const forwardDirection =
    stackedData.length >= 2 && first !== undefined && last !== undefined
      ? {
          diffNok: last.total - first.total,
          firstMonth: first.contract_month,
          lastMonth: last.contract_month,
        }
      : null;

  return {
    forwardDirection,
    hasMonthsAfter2027,
    monthTicks,
    stackedData,
    yDomain,
    yTicks,
  };
};

const logDomainPad = function logDomainPad(
  dataMin: number,
  dataMax: number
): [number, number] {
  const lo = Math.max(dataMin * 0.96, 1e-6);
  const hi = dataMax * 1.06;
  return [lo, hi];
};

const logEvenTicks = function logEvenTicks(
  min: number,
  max: number,
  stepCount: number
): number[] {
  if (!(min > 0 && max > min && Number.isFinite(min) && Number.isFinite(max))) {
    return [];
  }
  const ln0 = Math.log(min);
  const ln1 = Math.log(max);
  const ticks: number[] = [];
  const n = Math.max(2, stepCount);
  for (let i = 0; i < n; i += 1) {
    ticks.push(Math.exp(ln0 + ((ln1 - ln0) * i) / (n - 1)));
  }
  return ticks;
};

export const buildBrentComparisonSeries = function buildBrentComparisonSeries(
  historical: readonly DieselPricesHistoricalRow[],
  brent: readonly BrentHistoricalRow[]
): BrentComparisonSeries | null {
  const brentByDate = new Map(
    brent.map((b) => [b.date, b.usd_per_barrel] as const)
  );
  const gasoilByDate = new Map(historical.map((h) => [h.date, h] as const));
  const dates = [...new Set([...gasoilByDate.keys(), ...brentByDate.keys()])]
    .filter((d) => {
      const row = gasoilByDate.get(d);
      const brUsd = brentByDate.get(d);
      if (row === undefined || brUsd === undefined) {
        return false;
      }
      return (
        brUsd > 0 &&
        Number.isFinite(brUsd) &&
        row.price > 0 &&
        Number.isFinite(row.price) &&
        row.usd_nok > 0 &&
        Number.isFinite(row.usd_nok)
      );
    })
    .toSorted((a, b) => a.localeCompare(b));

  const rawRows = dates
    .map((date) => {
      const row = gasoilByDate.get(date);
      const brUsd = brentByDate.get(date);
      const timeMs = isoDateToUtcNoonMs(date);
      if (
        row === undefined ||
        brUsd === undefined ||
        !Number.isFinite(timeMs)
      ) {
        return null;
      }
      return {
        brent_nok_bbl: brUsd * row.usd_nok,
        brent_usd_bbl: brUsd,
        date,
        gasoil_nok_mt: row.price * row.usd_nok,
        gasoil_usd_mt: row.price,
        timeMs,
      };
    })
    .filter((r) => r !== null);

  const [base] = rawRows;
  if (rawRows.length < 2 || base === undefined) {
    return null;
  }

  const points: BrentComparisonPoint[] = rawRows.map((r) => ({
    ...r,
    brent_pct:
      ((r.brent_nok_bbl - base.brent_nok_bbl) / base.brent_nok_bbl) * 100,
    gasoil_pct:
      ((r.gasoil_nok_mt - base.gasoil_nok_mt) / base.gasoil_nok_mt) * 100,
  }));

  const [first] = points;
  const last = points.at(-1);
  if (first === undefined || last === undefined) {
    return null;
  }

  const gasoilVals = points.map((p) => p.gasoil_nok_mt);
  const brentVals = points.map((p) => p.brent_nok_bbl);
  const gasoilDomain = logDomainPad(
    Math.min(...gasoilVals),
    Math.max(...gasoilVals)
  );
  const brentDomain = logDomainPad(
    Math.min(...brentVals),
    Math.max(...brentVals)
  );

  return {
    brentDomain,
    brentTicks: logEvenTicks(
      brentDomain[0],
      brentDomain[1],
      LOG_AXIS_TICK_STEPS
    ),
    gasoilDomain,
    gasoilTicks: logEvenTicks(
      gasoilDomain[0],
      gasoilDomain[1],
      LOG_AXIS_TICK_STEPS
    ),
    monthTicks: monthStartTimestampsUtc(first.timeMs, last.timeMs),
    points,
    spanYears: first.date.slice(0, 4) !== last.date.slice(0, 4),
  };
};
