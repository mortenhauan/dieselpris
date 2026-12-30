"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { StackedFuturesRow } from "@/lib/chart-series";
import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import {
  PUMP_PRICE_STACK_LAYERS,
  PUMP_PRICE_STACK_LAYERS_TOOLTIP,
} from "@/lib/pump-price-model";

export interface FuturesForecastCanvasProps {
  monthTicks: number[];
  stackedData: StackedFuturesRow[];
  yDomain: [number, number];
  yTicks: number[];
}

const formatKrPerLiter = function formatKrPerLiter(value: number): string {
  return `${formatNbKr(value, 2)} kr/l`;
};

const formatYAxisKr = function formatYAxisKr(value: number): string {
  return `${value} kr`;
};

const tickLabel = (timeMs: number) =>
  new Date(timeMs).toLocaleDateString("nb-NO", {
    month: "short",
    timeZone: "UTC",
    year: "2-digit",
  });

interface FuturesChartTooltipProps {
  active?: boolean;
  payload?: readonly { payload?: unknown }[];
}

const FuturesChartTooltip = ({ active, payload }: FuturesChartTooltipProps) => {
  if (!(active && payload?.length)) {
    return null;
  }
  const row = payload[0]?.payload as StackedFuturesRow;
  const totalTaxes = row.veibruks + row.co2 + row.mva;
  const taxSharePercent = row.total > 0 ? (totalTaxes / row.total) * 100 : null;
  const showFooter = taxSharePercent !== null || row.price > 0;
  return (
    <div className="min-w-[215px] rounded-xl border border-border bg-card p-3.5 shadow-lg">
      <p className="text-sm font-semibold text-foreground">
        {row.contract_month}
      </p>
      <p className="mb-2 text-xs text-muted-foreground">
        Børsdag {formatNbShortDate(row.quote_date)}
      </p>
      <p className="mb-2.5 text-sm font-semibold tabular-nums text-foreground">
        {formatKrPerLiter(row.total)}
      </p>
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
            <span className="tabular-nums text-foreground">
              {formatNbKr(row[layer.key], 2)} kr
            </span>
          </div>
        ))}
      </div>
      {showFooter ? (
        <div className="mt-2.5 space-y-1.5 border-t border-border pt-2">
          {taxSharePercent === null ? null : (
            <div className="flex justify-between gap-4 text-xs text-muted-foreground">
              <span>Andel avgifter inkl. MVA</span>
              <span className="font-semibold tabular-nums text-foreground">
                {taxSharePercent.toFixed(0)}&nbsp;%
              </span>
            </div>
          )}
          {row.price > 0 ? (
            <p className="text-xs tabular-nums text-muted-foreground">
              Råvare på børs: {Math.round(row.price).toLocaleString("nb-NO")}{" "}
              USD/tonn
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export const FuturesForecastCanvas = ({
  monthTicks,
  stackedData,
  yDomain,
  yTicks,
}: FuturesForecastCanvasProps) => (
  <ResponsiveContainer
    width="100%"
    height="100%"
    initialDimension={{ height: 280, width: 900 }}
  >
    <AreaChart
      data={stackedData}
      margin={{ bottom: 0, left: 0, right: 8, top: 8 }}
    >
      <XAxis
        dataKey="timeMs"
        type="number"
        scale="time"
        domain={["dataMin", "dataMax"]}
        ticks={monthTicks}
        tickFormatter={tickLabel}
        tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
        axisLine={{ stroke: "var(--chart-grid)" }}
        tickLine={false}
        minTickGap={24}
      />
      <YAxis
        tickFormatter={formatYAxisKr}
        tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
        axisLine={false}
        tickLine={false}
        domain={yDomain}
        ticks={yTicks}
        width={52}
      />
      <Tooltip content={FuturesChartTooltip} />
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
    </AreaChart>
  </ResponsiveContainer>
);
