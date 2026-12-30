"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import {
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  dateFromChartTooltipLabel,
  isoDateToUtcNoonMs,
  monthStartTimestampsUtc,
} from "@/lib/chart-time-axis";
import type {
  BrentHistoricalRow,
  DieselPricesHistoricalRow,
} from "@/lib/diesel-prices-payload";
import {
  formatNbKr,
  formatNbPercent,
  formatNbShortDate,
} from "@/lib/format-nb";
import { cn } from "@/lib/utils";

const GASOIL_STROKE = "var(--chart-raw)";
const BRENT_STROKE = "var(--chart-brent)";
const LOG_AXIS_TICK_STEPS = 5;

type ChartScaleMode = "indexed" | "log";

interface MergedRow {
  date: string;
  brent_nok_bbl: number;
  brent_usd_bbl: number;
  gasoil_nok_mt: number;
  gasoil_usd_mt: number;
  gasoil_pct: number;
  brent_pct: number;
}

interface TimeSeriesRow extends MergedRow {
  timeMs: number;
}

const mergeGasoilBrentByDate = function mergeGasoilBrentByDate(
  historical: DieselPricesHistoricalRow[],
  brent: BrentHistoricalRow[]
): MergedRow[] {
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

  const rawRows = dates.map((date) => {
    const row = gasoilByDate.get(date) as DieselPricesHistoricalRow;
    const brUsd = brentByDate.get(date) as number;
    return {
      brent_nok_bbl: brUsd * row.usd_nok,
      brent_usd_bbl: brUsd,
      date,
      gasoil_nok_mt: row.price * row.usd_nok,
      gasoil_usd_mt: row.price,
    };
  });

  const [base] = rawRows;
  if (base === undefined) {
    return [];
  }

  return rawRows.map((r) => ({
    ...r,
    brent_pct:
      ((r.brent_nok_bbl - base.brent_nok_bbl) / base.brent_nok_bbl) * 100,
    gasoil_pct:
      ((r.gasoil_nok_mt - base.gasoil_nok_mt) / base.gasoil_nok_mt) * 100,
  }));
};

const createMonthTickFormatterMs = function createMonthTickFormatterMs(
  spanYears: boolean
) {
  return function formatMonthTick(ms: number): string {
    return new Date(ms).toLocaleDateString(
      "nb-NO",
      spanYears
        ? { month: "short", timeZone: "UTC", year: "2-digit" }
        : { month: "short", timeZone: "UTC" }
    );
  };
};

const formatGasoilAxisTick = function formatGasoilAxisTick(n: number): string {
  return Math.round(n).toLocaleString("nb-NO");
};

const formatBrentAxisTick = function formatBrentAxisTick(n: number): string {
  return Math.round(n).toLocaleString("nb-NO");
};

const formatPctAxisTick = function formatPctAxisTick(n: number): string {
  const rounded = Math.round(n);
  if (rounded === 0) {
    return "0 %";
  }
  return `${rounded > 0 ? "+" : "−"}${Math.abs(rounded)} %`;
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

interface ChartTooltipProps {
  active?: boolean;
  label?: unknown;
  payload?: readonly {
    payload?: TimeSeriesRow;
  }[];
  mode: ChartScaleMode;
}

const lastPointDot = function lastPointDot(
  stroke: string,
  lastIndex: number
): (props: unknown) => ReactElement | null {
  return function renderDot(props: unknown) {
    const p = props as { cx?: number; cy?: number; index?: number };
    if (p.index !== lastIndex || p.cx === undefined || p.cy === undefined) {
      return null;
    }
    return (
      <circle
        cx={p.cx}
        cy={p.cy}
        fill={stroke}
        r={4}
        stroke="var(--card)"
        strokeWidth={1.5}
      />
    );
  };
};

const formatSignedPct = function formatSignedPct(v: number): string {
  const rounded = Math.round(v * 10) / 10;
  if (rounded === 0) {
    return "0,0\u00A0%";
  }
  return `${rounded > 0 ? "+" : "−"}${formatNbPercent(Math.abs(rounded), 1)}`;
};

const ComparisonTooltip = ({
  active,
  label,
  mode,
  payload,
}: ChartTooltipProps) => {
  if (!(active && payload?.length)) {
    return null;
  }
  const row = payload[0]?.payload;
  if (!row) {
    return null;
  }
  const labelDate = dateFromChartTooltipLabel(label);
  const dateLabel = labelDate
    ? labelDate.toLocaleDateString("nb-NO", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      })
    : formatNbShortDate(row.date);

  return (
    <div className="min-w-[230px] rounded-xl border border-border bg-card p-3.5 shadow-lg">
      <p className="mb-2 text-sm font-semibold text-foreground">{dateLabel}</p>
      <div className="space-y-2 text-xs">
        <div className="flex items-start justify-between gap-4">
          <span className="flex items-center gap-2 text-muted-foreground">
            <span
              className="mt-0.5 size-2 shrink-0 rounded-full"
              style={{ backgroundColor: GASOIL_STROKE }}
            />
            Dieselråvare (gasoil)
          </span>
          <span className="text-right tabular-nums">
            <span className="block font-semibold text-foreground">
              {mode === "indexed"
                ? formatSignedPct(row.gasoil_pct)
                : `${Math.round(row.gasoil_nok_mt).toLocaleString("nb-NO")} kr/tonn`}
            </span>
            <span className="block text-muted-foreground">
              {Math.round(row.gasoil_nok_mt).toLocaleString("nb-NO")} kr/tonn ·{" "}
              {Math.round(row.gasoil_usd_mt).toLocaleString("nb-NO")} USD/tonn
            </span>
          </span>
        </div>

        <div className="flex items-start justify-between gap-4">
          <span className="flex items-center gap-2 text-muted-foreground">
            <span
              className="mt-0.5 size-2 shrink-0 rounded-full"
              style={{ backgroundColor: BRENT_STROKE }}
            />
            Råolje (Brent)
          </span>
          <span className="text-right tabular-nums">
            <span className="block font-semibold text-foreground">
              {mode === "indexed"
                ? formatSignedPct(row.brent_pct)
                : `${formatNbKr(row.brent_nok_bbl, 0)} kr/fat`}
            </span>
            <span className="block text-muted-foreground">
              {formatNbKr(row.brent_nok_bbl, 0)} kr/fat ·{" "}
              {formatNbKr(row.brent_usd_bbl, 1)} USD/fat
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

const IndexedComparisonTooltip = (props: Omit<ChartTooltipProps, "mode">) => (
  <ComparisonTooltip {...props} mode="indexed" />
);

const LogComparisonTooltip = (props: Omit<ChartTooltipProps, "mode">) => (
  <ComparisonTooltip {...props} mode="log" />
);

export const DieselBrentLogChart = ({
  brent,
  historical,
}: {
  historical: DieselPricesHistoricalRow[];
  brent: BrentHistoricalRow[];
}) => {
  const [mode, setMode] = useState<ChartScaleMode>("indexed");

  const merged = useMemo(
    () => mergeGasoilBrentByDate(historical, brent),
    [brent, historical]
  );

  const timeSeriesData = useMemo(
    (): TimeSeriesRow[] =>
      merged
        .map((r) => {
          const timeMs = isoDateToUtcNoonMs(r.date);
          return Number.isFinite(timeMs) ? { ...r, timeMs } : null;
        })
        .filter((r): r is TimeSeriesRow => r !== null),
    [merged]
  );

  const spanYears = useMemo(() => {
    const y0 = timeSeriesData[0]?.date.slice(0, 4) ?? "";
    const y1 = timeSeriesData.at(-1)?.date.slice(0, 4) ?? "";
    return y0 !== y1;
  }, [timeSeriesData]);

  const formatMonthTick = useMemo(
    () => createMonthTickFormatterMs(spanYears),
    [spanYears]
  );

  const monthTicks = useMemo(() => {
    const [first] = timeSeriesData;
    const last = timeSeriesData.at(-1);
    if (first === undefined || last === undefined) {
      return [];
    }
    return monthStartTimestampsUtc(first.timeMs, last.timeMs);
  }, [timeSeriesData]);

  const lastChartIndex = Math.max(0, timeSeriesData.length - 1);
  const [firstRow] = timeSeriesData;
  const lastRow = timeSeriesData.at(-1);

  const gasoilDomain = useMemo((): [number, number] | undefined => {
    if (timeSeriesData.length === 0) {
      return undefined;
    }
    const vals = timeSeriesData.map((r) => r.gasoil_nok_mt);
    return logDomainPad(Math.min(...vals), Math.max(...vals));
  }, [timeSeriesData]);

  const brentDomain = useMemo((): [number, number] | undefined => {
    if (timeSeriesData.length === 0) {
      return undefined;
    }
    const vals = timeSeriesData.map((r) => r.brent_nok_bbl);
    return logDomainPad(Math.min(...vals), Math.max(...vals));
  }, [timeSeriesData]);

  const gasoilTicks = useMemo(() => {
    if (gasoilDomain === undefined) {
      return [];
    }
    return logEvenTicks(gasoilDomain[0], gasoilDomain[1], LOG_AXIS_TICK_STEPS);
  }, [gasoilDomain]);

  const brentTicks = useMemo(() => {
    if (brentDomain === undefined) {
      return [];
    }
    return logEvenTicks(brentDomain[0], brentDomain[1], LOG_AXIS_TICK_STEPS);
  }, [brentDomain]);

  if (merged.length < 2 || !firstRow || !lastRow) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
        Vi mangler sammenlignbare priser for dieselråvare og råolje i denne
        perioden.
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-foreground tabular-nums">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: GASOIL_STROKE }}
            />
            Gasoil: {formatSignedPct(lastRow.gasoil_pct)}
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-foreground tabular-nums">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: BRENT_STROKE }}
            />
            Brent: {formatSignedPct(lastRow.brent_pct)}
          </span>
          <span className="text-xs text-muted-foreground">
            ({formatNbShortDate(firstRow.date)} –{" "}
            {formatNbShortDate(lastRow.date)})
          </span>
        </div>

        <fieldset className="inline-flex rounded-lg border border-border bg-secondary/50 p-1">
          <legend className="sr-only">
            Velg visning for sammenligningsgraf
          </legend>
          <button
            type="button"
            onClick={() => {
              setMode("indexed");
            }}
            aria-pressed={mode === "indexed"}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              mode === "indexed"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Prosentvis (%)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("log");
            }}
            aria-pressed={mode === "log"}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              mode === "log"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Logaritmisk (kr)
          </button>
        </fieldset>
      </div>

      <div className="h-[240px] w-full sm:h-[300px] md:h-[340px]">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ height: 300, width: 800 }}
        >
          {mode === "indexed" ? (
            <ComposedChart
              data={timeSeriesData}
              margin={{ bottom: 0, left: 0, right: 10, top: 10 }}
            >
              <XAxis
                dataKey="timeMs"
                domain={["dataMin", "dataMax"]}
                scale="time"
                tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                tickFormatter={formatMonthTick}
                tickLine={false}
                ticks={monthTicks}
                type="number"
                axisLine={{ stroke: "var(--chart-grid)" }}
              />
              <YAxis
                tickFormatter={formatPctAxisTick}
                tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip content={IndexedComparisonTooltip} />
              <ReferenceLine
                y={0}
                stroke="var(--chart-grid)"
                strokeWidth={1.5}
              />
              <Line
                dataKey="gasoil_pct"
                dot={lastPointDot(GASOIL_STROKE, lastChartIndex)}
                isAnimationActive={false}
                name="Gasoil"
                stroke={GASOIL_STROKE}
                strokeWidth={2.5}
                type="linear"
              />
              <Line
                dataKey="brent_pct"
                dot={lastPointDot(BRENT_STROKE, lastChartIndex)}
                isAnimationActive={false}
                name="Brent"
                stroke={BRENT_STROKE}
                strokeWidth={2.5}
                type="linear"
              />
              {monthTicks.map((t) => (
                <ReferenceLine
                  key={t}
                  stroke="var(--chart-grid)"
                  strokeDasharray="4 5"
                  strokeWidth={1}
                  x={t}
                />
              ))}
            </ComposedChart>
          ) : (
            <ComposedChart
              data={timeSeriesData}
              margin={{ bottom: 0, left: 0, right: 0, top: 10 }}
            >
              <XAxis
                dataKey="timeMs"
                domain={["dataMin", "dataMax"]}
                scale="time"
                tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                tickFormatter={formatMonthTick}
                tickLine={false}
                ticks={monthTicks}
                type="number"
                axisLine={{ stroke: "var(--chart-grid)" }}
              />
              <YAxis
                allowDecimals={false}
                domain={gasoilDomain}
                interval={0}
                niceTicks="none"
                orientation="left"
                scale="log"
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                tickFormatter={formatGasoilAxisTick}
                tickLine={false}
                ticks={gasoilTicks}
                type="number"
                width={56}
                yAxisId="gasoil"
              />
              <YAxis
                allowDecimals={false}
                domain={brentDomain}
                interval={0}
                niceTicks="none"
                orientation="right"
                scale="log"
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                tickFormatter={formatBrentAxisTick}
                tickLine={false}
                ticks={brentTicks}
                type="number"
                width={48}
                yAxisId="brent"
              />
              <Tooltip content={LogComparisonTooltip} />
              <Line
                dataKey="gasoil_nok_mt"
                dot={lastPointDot(GASOIL_STROKE, lastChartIndex)}
                isAnimationActive={false}
                name="Gasoil"
                stroke={GASOIL_STROKE}
                strokeWidth={2.5}
                type="linear"
                yAxisId="gasoil"
              />
              <Line
                dataKey="brent_nok_bbl"
                dot={lastPointDot(BRENT_STROKE, lastChartIndex)}
                isAnimationActive={false}
                name="Brent"
                stroke={BRENT_STROKE}
                strokeWidth={2.5}
                type="linear"
                yAxisId="brent"
              />
              {monthTicks.map((t) => (
                <ReferenceLine
                  key={t}
                  stroke="var(--chart-grid)"
                  strokeDasharray="4 5"
                  strokeWidth={1}
                  x={t}
                />
              ))}
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: GASOIL_STROKE }}
          />
          {mode === "indexed"
            ? "Dieselråvare (ICE gasoil), utvikling i NOK"
            : "Venstre akse: ICE gasoil i kr/tonn (logaritmisk)"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: BRENT_STROKE }}
          />
          {mode === "indexed"
            ? "Råolje (Brent), utvikling i NOK"
            : "Høyre akse: Brent råolje i kr/fat (logaritmisk)"}
        </span>
      </div>
    </div>
  );
};
