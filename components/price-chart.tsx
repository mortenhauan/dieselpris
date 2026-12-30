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

import {
  dateFromChartTooltipLabel,
  isoDateToUtcNoonMs,
  monthStartTimestampsUtc,
} from "@/lib/chart-time-axis";
import type { DieselPricesHistoricalRow } from "@/lib/diesel-prices-payload";
import { expandHistoricalTradingToCalendarDays } from "@/lib/expand-historical-to-calendar-days";
import type { ExpandedHistoricalRow } from "@/lib/expand-historical-to-calendar-days";
import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import {
  PUMP_PRICE_STACK_LAYERS,
  PUMP_PRICE_STACK_LAYERS_TOOLTIP,
  pumpPriceComponents,
} from "@/lib/pump-price-model";
import type { PumpPriceLayerKey } from "@/lib/pump-price-model";
import type { RegionId } from "@/lib/regional-price-model";

type StackedRow = ExpandedHistoricalRow &
  Record<PumpPriceLayerKey, number> & { timeMs: number; total: number };

interface PriceChartProps {
  data: DieselPricesHistoricalRow[];
  regionId: RegionId;
}

const Y_STEP_KR = 5;

const toStackedRows = function toStackedRows(
  data: ExpandedHistoricalRow[],
  regionId: RegionId
): StackedRow[] {
  return data.map((row) => {
    const parts = pumpPriceComponents(row.price_nok_liter, regionId, row.date);
    return {
      ...row,
      co2: parts.co2,
      distribution: parts.distribution,
      mva: parts.mva,
      raw: parts.raw,
      timeMs: isoDateToUtcNoonMs(row.date),
      total: parts.total,
      veibruks: parts.veibruks,
    };
  });
};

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
  const row = payload[0]?.payload as StackedRow;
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

const axisTicksFromStacked = function axisTicksFromStacked(data: StackedRow[]) {
  if (data.length === 0) {
    return {
      monthTicks: [] as number[],
      spanYears: false,
      yDomain: [0, 30] as [number, number],
      yTicks: [0, 5, 10, 15, 20, 25, 30],
    };
  }

  const sorted = [...data].toSorted((a, b) => a.date.localeCompare(b.date));
  const [first] = sorted;
  const last = sorted.at(-1);
  const monthTicks =
    first !== undefined && last !== undefined
      ? monthStartTimestampsUtc(first.timeMs, last.timeMs)
      : [];
  const totals = sorted.map((d) => d.total);
  const { yTicks, yDomain } = yScaleFromTotals(totals);
  const y0 = sorted[0]?.date.slice(0, 4) ?? "";
  const y1 = sorted.at(-1)?.date.slice(0, 4) ?? "";

  return {
    monthTicks,
    spanYears: y0 !== y1,
    yDomain,
    yTicks,
  };
};

export const PriceChart = ({ data, regionId }: PriceChartProps) => {
  const stackedData = useMemo(() => {
    const sorted = [...data].toSorted((a, b) => a.date.localeCompare(b.date));
    const daily = expandHistoricalTradingToCalendarDays(sorted);
    return toStackedRows(daily, regionId);
  }, [data, regionId]);
  const { monthTicks, yTicks, yDomain, spanYears } = useMemo(
    () => axisTicksFromStacked(stackedData),
    [stackedData]
  );

  const formatMonthTick = useMemo(
    () => createMonthTickFormatterMs(spanYears),
    [spanYears]
  );

  return (
    <div className="flex flex-1 flex-col justify-between w-full">
      <div className="h-[240px] w-full sm:h-[300px] md:h-[360px]">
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
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
        {PUMP_PRICE_STACK_LAYERS_TOOLTIP.map((layer) => (
          <span
            key={layer.key}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: layer.color }}
            />
            {layer.name}
          </span>
        ))}
      </div>
    </div>
  );
};
