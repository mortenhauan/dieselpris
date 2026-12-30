"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { StackedPriceRow } from "@/lib/chart-series";
import { dateFromChartTooltipLabel } from "@/lib/chart-time-axis";
import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import {
  PUMP_PRICE_STACK_LAYERS,
  PUMP_PRICE_STACK_LAYERS_TOOLTIP,
} from "@/lib/pump-price-model";

export interface PriceChartCanvasProps {
  monthTicks: number[];
  spanYears: boolean;
  stackedData: StackedPriceRow[];
  yDomain: [number, number];
  yTicks: number[];
}

const formatChartTooltipDate = function formatChartTooltipDate(d: Date) {
  return d.toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
};

const formatChartYAxisKr = function formatChartYAxisKr(value: number): string {
  return `${value} kr`;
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

interface PriceChartTooltipProps {
  active?: boolean;
  label?: unknown;
  payload?: readonly { payload?: unknown }[];
}

const PriceChartTooltip = ({
  active,
  label,
  payload,
}: PriceChartTooltipProps) => {
  if (!(active && payload?.length)) {
    return null;
  }
  const row = payload[0]?.payload as StackedPriceRow;
  const fx =
    Number.isFinite(row.usd_nok) && row.usd_nok > 0 ? row.usd_nok : null;
  const labelDate = dateFromChartTooltipLabel(label);
  const dateHeading =
    labelDate === null
      ? formatNbShortDate(row.date)
      : formatChartTooltipDate(labelDate);
  const totalTaxes = row.veibruks + row.co2 + row.mva;
  const taxSharePercent = row.total > 0 ? (totalTaxes / row.total) * 100 : null;
  return (
    <div className="min-w-[215px] rounded-xl border border-border bg-card p-3.5 shadow-lg">
      <p className="text-sm font-semibold text-foreground">{dateHeading}</p>
      {row.is_carried ? (
        <p className="mt-0.5 mb-2 text-xs text-muted-foreground">
          Råvarepris fra siste børsdag ({formatNbShortDate(row.quote_date)})
        </p>
      ) : (
        <div className="mb-2" />
      )}
      <div className="space-y-1.5">
        {PUMP_PRICE_STACK_LAYERS_TOOLTIP.map((layer) => (
          <div
            key={layer.key}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-2 text-muted-foreground">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: layer.color }}
              />
              {layer.name}
            </span>
            <span className="font-medium tabular-nums text-foreground">
              {formatNbKr(row[layer.key], 2)} kr
            </span>
          </div>
        ))}
        <div className="mt-2 flex items-center justify-between gap-4 border-t border-border pt-2 text-sm font-semibold text-foreground">
          <span>Veiledende pumpepris</span>
          <span className="tabular-nums">{formatNbKr(row.total, 2)} kr/l</span>
        </div>
        {taxSharePercent === null ? null : (
          <div className="flex items-center justify-between gap-4 pt-1 text-xs text-muted-foreground">
            <span>Andel avgifter inkl. MVA</span>
            <span className="font-semibold tabular-nums text-foreground">
              {taxSharePercent.toFixed(0)}&nbsp;%
            </span>
          </div>
        )}
      </div>
      {row.price > 0 || fx !== null ? (
        <p className="mt-2 border-t border-border pt-2 text-xs tabular-nums text-muted-foreground">
          {row.price > 0
            ? `${Math.round(row.price).toLocaleString("nb-NO")} USD/tonn`
            : null}
          {row.price > 0 && fx !== null ? " · " : null}
          {fx === null
            ? null
            : `USD/NOK ${fx.toLocaleString("nb-NO", {
                maximumFractionDigits: 4,
                minimumFractionDigits: 2,
              })}`}
        </p>
      ) : null}
    </div>
  );
};

export const PriceChartCanvas = ({
  monthTicks,
  spanYears,
  stackedData,
  yDomain,
  yTicks,
}: PriceChartCanvasProps) => {
  const formatMonthTick = useMemo(
    () => createMonthTickFormatterMs(spanYears),
    [spanYears]
  );

  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
      initialDimension={{ height: 320, width: 800 }}
    >
      <AreaChart
        data={stackedData}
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
          tickFormatter={formatChartYAxisKr}
          tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          domain={yDomain}
          ticks={yTicks}
          width={52}
        />
        <Tooltip content={PriceChartTooltip} />
        {PUMP_PRICE_STACK_LAYERS.map((layer) => (
          <Area
            key={layer.key}
            type="linear"
            dataKey={layer.key}
            name={layer.name}
            stackId="pump"
            stroke={layer.color}
            fill={layer.color}
            fillOpacity={0.94}
            strokeWidth={0.5}
            isAnimationActive={false}
          />
        ))}
        {monthTicks.map((t) => (
          <ReferenceLine
            key={t}
            stroke="var(--chart-grid)"
            strokeDasharray="4 5"
            strokeWidth={1}
            x={t}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
};
