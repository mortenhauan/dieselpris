"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { InfoPopover } from "@/components/info-popover";
import { isoDateToUtcNoonMs } from "@/lib/chart-time-axis";
import { DIESEL_LITERS_PER_METRIC_TON } from "@/lib/diesel-prices-payload";
import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import {
  PUMP_PRICE_STACK_LAYERS,
  PUMP_PRICE_STACK_LAYERS_TOOLTIP,
  pumpPriceComponents,
} from "@/lib/pump-price-model";
import type { PumpPriceLayerKey } from "@/lib/pump-price-model";
import { getRegionPriceProfile } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";

interface Contract {
  contract_code: string;
  quote_date: string;
  duty_at_utc_ymd: string;
  contract_month: string;
  last_price: number;
  high: number | null;
  low: number | null;
  change: number;
  change_percent: number;
}

interface FuturesForecastProps {
  contracts: Contract[];
  exchangeRate: number;
  exchangeDate: string | null;
  regionId: RegionId;
}

const Y_STEP_KR = 5;

const sessionDayRangeHintBody = () => (
  <p>
    Laveste og høyeste dagsnotering for denne månedskontrakten på siste børsdag,
    omregnet til kr/l med samme valutakurs og avgifter som estimatet. Viser ikke
    forventet billigste og dyreste pumpepris den måneden.
  </p>
);

type StackedFuturesRow = {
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

const toStackedFutures = function toStackedFutures(
  contracts: Contract[],
  exchangeRate: number,
  regionId: RegionId,
  litersPerTon: number
): StackedFuturesRow[] {
  const rows = contracts.map((c) => {
    const price_nok_liter =
      Math.round(((c.last_price * exchangeRate) / litersPerTon) * 100) / 100;
    const parts = pumpPriceComponents(
      price_nok_liter,
      regionId,
      c.duty_at_utc_ymd
    );

    let session_pump_low: number | null = null;
    let session_pump_high: number | null = null;
    if (c.low !== null && c.high !== null) {
      const rawLowNokLiter =
        Math.round(((c.low * exchangeRate) / litersPerTon) * 100) / 100;
      const rawHighNokLiter =
        Math.round(((c.high * exchangeRate) / litersPerTon) * 100) / 100;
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

  const firstTotal = rows[0]?.total ?? 0;
  for (const row of rows) {
    row.deltaFromFirst = row.total - firstTotal;
  }
  return rows;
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

const formatKrPerLiter = function formatKrPerLiter(value: number): string {
  return `${formatNbKr(value, 2)} kr/l`;
};

const formatSignedDelta = function formatSignedDelta(delta: number): string {
  const rounded = Math.round(delta * 100) / 100;
  if (rounded === 0) {
    return "0,00 kr";
  }
  const sign = rounded > 0 ? "+" : "−";
  return `${sign}${formatNbKr(Math.abs(rounded), 2)} kr`;
};

const formatYAxisKr = function formatYAxisKr(value: number): string {
  return `${value} kr`;
};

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

const tickLabel = (timeMs: number) =>
  new Date(timeMs).toLocaleDateString("nb-NO", {
    month: "short",
    timeZone: "UTC",
    year: "2-digit",
  });

export const FuturesForecast = ({
  contracts,
  exchangeDate,
  exchangeRate,
  regionId,
}: FuturesForecastProps) => {
  const region = getRegionPriceProfile(regionId);
  const stackedData = toStackedFutures(
    contracts,
    exchangeRate,
    regionId,
    DIESEL_LITERS_PER_METRIC_TON
  );
  const { yTicks, yDomain } = yScaleFromTotals(stackedData.map((d) => d.total));
  const monthTicks = stackedData.map((r) => r.timeMs);

  const [firstRow] = stackedData;
  const lastRow = stackedData.at(-1);
  const hasMonthsAfter2027 = contracts.some(
    (contract) => contract.duty_at_utc_ymd >= "2028-01-01"
  );
  const firstTotal = firstRow?.total ?? 0;
  const lastTotal = lastRow?.total ?? 0;
  const priceDiff = lastTotal - firstTotal;
  const priceDiffPercent = (
    firstTotal > 0 ? (priceDiff / firstTotal) * 100 : 0
  ).toLocaleString("nb-NO", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  });

  let priceDiffClass = "bg-secondary text-muted-foreground";
  if (priceDiff < 0) {
    priceDiffClass = "bg-emerald-500/12 text-emerald-700";
  } else if (priceDiff > 0) {
    priceDiffClass = "bg-red-500/12 text-red-700";
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="mb-2 flex items-center gap-1.5">
            <h3 className="text-lg font-semibold text-foreground md:text-xl">
              Beregnet literpris per leveringsmåned ({region.shortLabel})
            </h3>
            <InfoPopover
              label="Slik beregnes terminprisene"
              title="Hva er månedlige terminkontrakter?"
            >
              <p>
                En terminkontrakt er en avtale om levering av dieselråvare i en
                fremtidig måned. Vi bruker dagens børspriser, dagens valutakurs
                fra Norges Bank, vedtatte avgifter per 1. i hver leveringsmåned
                og modellert påslag for {region.label}.
              </p>
              <p>
                Forskjellen fra første til siste måned sammenligner to
                leveringsmåneder i modellen — ikke mot dagens stasjonspris.
              </p>
            </InfoPopover>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Viser nivået dieselråvare handles til på ICE-børsen for levering i
            hver måned, med vedtatte avgifter for fossil autodiesel.
          </p>
        </div>
        {firstRow && lastRow && stackedData.length >= 2 ? (
          <p
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold tabular-nums ${priceDiffClass}`}
          >
            {firstRow.contract_month} → {lastRow.contract_month}:{" "}
            {priceDiff > 0 ? "+" : "−"}
            {formatNbKr(Math.abs(priceDiff), 2)} kr/l (
            {priceDiff > 0 ? "+" : ""}
            {priceDiffPercent}&nbsp;%)
          </p>
        ) : null}
      </div>

      <div className="h-[220px] w-full sm:h-[280px] md:h-[320px]">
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

      <div className="mt-6 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[280px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/40 text-left">
              <th className="px-4 py-3 font-medium text-muted-foreground">
                Leveringsmåned
              </th>
              <th className="hidden px-4 py-3 text-right font-medium text-muted-foreground md:table-cell">
                <span className="inline-flex w-full items-center justify-end gap-1">
                  Lavest (børsdag)
                  <InfoPopover
                    label="Lavest på børsdagen"
                    side="top"
                    align="end"
                  >
                    {sessionDayRangeHintBody()}
                  </InfoPopover>
                </span>
              </th>
              <th className="hidden px-4 py-3 text-right font-medium text-muted-foreground md:table-cell">
                <span className="inline-flex w-full items-center justify-end gap-1">
                  Høyest (børsdag)
                  <InfoPopover
                    label="Høyest på børsdagen"
                    side="top"
                    align="end"
                  >
                    {sessionDayRangeHintBody()}
                  </InfoPopover>
                </span>
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Mot første mnd
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Veiledende pris
              </th>
            </tr>
          </thead>
          <tbody>
            {stackedData.map((row, idx) => {
              let deltaTone = "text-muted-foreground";
              if (row.deltaFromFirst < -0.005) {
                deltaTone = "text-emerald-700";
              } else if (row.deltaFromFirst > 0.005) {
                deltaTone = "text-red-700";
              }
              return (
                <tr
                  key={row.contract_code}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    {row.contract_month}
                    <time
                      dateTime={row.quote_date}
                      className="mt-0.5 block text-xs font-normal text-muted-foreground"
                    >
                      Børsdag {formatNbShortDate(row.quote_date)}
                    </time>
                  </td>
                  <td className="hidden px-4 py-3 text-right tabular-nums text-muted-foreground md:table-cell">
                    {row.session_pump_low === null
                      ? "—"
                      : formatKrPerLiter(row.session_pump_low)}
                  </td>
                  <td className="hidden px-4 py-3 text-right tabular-nums text-muted-foreground md:table-cell">
                    {row.session_pump_high === null
                      ? "—"
                      : formatKrPerLiter(row.session_pump_high)}
                  </td>
                  <td
                    className={`px-4 py-3 text-right text-xs font-medium tabular-nums sm:text-sm ${deltaTone}`}
                  >
                    {idx === 0 ? "—" : formatSignedDelta(row.deltaFromFirst)}
                  </td>
                  <td className="px-4 py-3 text-right text-base font-semibold tabular-nums text-foreground">
                    {formatKrPerLiter(row.total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Avgifter per 1. i hver leveringsmåned · Valuta{" "}
        {exchangeRate.toLocaleString("nb-NO", {
          maximumFractionDigits: 4,
          minimumFractionDigits: 4,
        })}{" "}
        USD/NOK (
        {exchangeDate ? formatNbShortDate(exchangeDate) : "ukjent dato"}) · ICE
        lavsvovel gasoil.
        {hasMonthsAfter2027
          ? " Måneder etter 2027 bruker 2027-satsene som utgangspunkt."
          : null}
      </p>
    </div>
  );
};
