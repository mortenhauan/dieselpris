import { FuturesForecastChart } from "@/components/futures-forecast-chart";
import { InfoPopover } from "@/components/info-popover";
import type { FuturesChartSeries } from "@/lib/chart-series";
import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import { PUMP_PRICE_STACK_LAYERS_TOOLTIP } from "@/lib/pump-price-model";
import { getRegionPriceProfile } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";

interface FuturesForecastProps {
  exchangeDate: string | null;
  exchangeRate: number;
  regionId: RegionId;
  series: FuturesChartSeries;
}

const sessionDayRangeHintBody = () => (
  <p>
    Laveste og høyeste dagsnotering for denne månedskontrakten på siste børsdag,
    omregnet til kr/l med samme valutakurs og avgifter som estimatet. Viser ikke
    forventet billigste og dyreste pumpepris den måneden.
  </p>
);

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

export const FuturesForecast = ({
  exchangeDate,
  exchangeRate,
  regionId,
  series,
}: FuturesForecastProps) => {
  const region = getRegionPriceProfile(regionId);
  const { hasMonthsAfter2027, monthTicks, stackedData, yDomain, yTicks } =
    series;

  const [firstRow] = stackedData;
  const lastRow = stackedData.at(-1);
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
        <FuturesForecastChart
          monthTicks={monthTicks}
          stackedData={stackedData}
          yDomain={yDomain}
          yTicks={yTicks}
        />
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
