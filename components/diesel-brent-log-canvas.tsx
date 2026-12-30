"use client";

import { useMemo } from "react";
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

import type {
  BrentComparisonPoint,
  BrentComparisonSeries,
} from "@/lib/chart-series";
import { dateFromChartTooltipLabel } from "@/lib/chart-time-axis";
import {
  formatNbKr,
  formatNbPercent,
  formatNbShortDate,
} from "@/lib/format-nb";

export type ChartScaleMode = "indexed" | "log";

export interface DieselBrentLogCanvasProps {
  mode: ChartScaleMode;
  series: BrentComparisonSeries;
}

const GASOIL_STROKE = "var(--chart-raw)";
const BRENT_STROKE = "var(--chart-brent)";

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

const formatSignedPct = function formatSignedPct(v: number): string {
  const rounded = Math.round(v * 10) / 10;
  if (rounded === 0) {
    return "0,0\u00A0%";
  }
  return `${rounded > 0 ? "+" : "−"}${formatNbPercent(Math.abs(rounded), 1)}`;
};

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

interface ChartTooltipProps {
  active?: boolean;
  label?: unknown;
  payload?: readonly {
    payload?: BrentComparisonPoint;
  }[];
  mode: ChartScaleMode;
}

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

export const DieselBrentLogCanvas = ({
  mode,
  series,
}: DieselBrentLogCanvasProps) => {
  const {
    brentDomain,
    brentTicks,
    gasoilDomain,
    gasoilTicks,
    monthTicks,
    points,
    spanYears,
  } = series;
  const formatMonthTick = useMemo(
    () => createMonthTickFormatterMs(spanYears),
    [spanYears]
  );
  const lastChartIndex = Math.max(0, points.length - 1);

  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
      initialDimension={{ height: 300, width: 800 }}
    >
      {mode === "indexed" ? (
        <ComposedChart
          data={points}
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
          <ReferenceLine y={0} stroke="var(--chart-grid)" strokeWidth={1.5} />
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
          data={points}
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
  );
};
