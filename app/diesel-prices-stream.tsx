import { connection } from "next/server";
import type { ReactNode } from "react";

import { DieselBrentLogChart } from "@/components/diesel-brent-log-chart";
import { DieselUseCaseComparison } from "@/components/diesel-use-case-comparison";
import { FuturesForecast } from "@/components/futures-forecast";
import { PriceChart } from "@/components/price-chart";
import { PriceHero, PriceHeroUnavailable } from "@/components/price-hero";
import type { ForwardDirectionSummary } from "@/components/price-hero";
import { RegionalMargins } from "@/components/regional-margins";
import { TaxBreakdown } from "@/components/tax-breakdown";
import { TaxExplainer } from "@/components/tax-explainer";
import {
  DIESEL_LITERS_PER_METRIC_TON,
  DIESEL_LITERS_PER_METRIC_TON_NB,
  DIESEL_STANDARD_DENSITY_NB,
} from "@/lib/diesel-prices-payload";
import type { DieselPricesHistoricalRow } from "@/lib/diesel-prices-payload";
import { expandHistoricalTradingToCalendarDays } from "@/lib/expand-historical-to-calendar-days";
import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import { getDieselPricesData } from "@/lib/get-diesel-prices";
import type { IceUlsContractRow } from "@/lib/ice-uls-forward-contracts";
import {
  getOsloDutyDate,
  pumpPriceComponents,
  rawPlusPublicDutiesNokPerLiter,
} from "@/lib/pump-price-model";
import { getRegionPriceProfile } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";

const computeHistoricalStats = function computeHistoricalStats(
  historical: readonly DieselPricesHistoricalRow[],
  regionId: RegionId,
  currentPumpTotal: number | null
): {
  weeklyPumpDeltaNok: number | null;
  ninetyDayAvgPumpNok: number | null;
  latestObservedDate: string | null;
} {
  if (historical.length === 0) {
    return {
      latestObservedDate: null,
      ninetyDayAvgPumpNok: null,
      weeklyPumpDeltaNok: null,
    };
  }
  const daily = expandHistoricalTradingToCalendarDays(historical);
  if (daily.length === 0) {
    return {
      latestObservedDate: null,
      ninetyDayAvgPumpNok: null,
      weeklyPumpDeltaNok: null,
    };
  }

  let sum = 0;
  for (const row of daily) {
    sum += pumpPriceComponents(row.price_nok_liter, regionId, row.date).total;
  }
  const ninetyDayAvgPumpNok = sum / daily.length;
  const latestRow = daily.at(-1);
  const weekAgoRow = daily.length >= 8 ? daily.at(-8) : undefined;
  let weeklyPumpDeltaNok: number | null = null;
  if (weekAgoRow !== undefined && currentPumpTotal !== null) {
    const weekAgoTotal = pumpPriceComponents(
      weekAgoRow.price_nok_liter,
      regionId,
      weekAgoRow.date
    ).total;
    weeklyPumpDeltaNok = currentPumpTotal - weekAgoTotal;
  }

  return {
    latestObservedDate: latestRow?.quote_date ?? null,
    ninetyDayAvgPumpNok,
    weeklyPumpDeltaNok,
  };
};

const computeForwardDirection = function computeForwardDirection(
  contracts: readonly IceUlsContractRow[],
  exchangeRate: number | null,
  regionId: RegionId
): ForwardDirectionSummary | null {
  if (exchangeRate === null || contracts.length < 2) {
    return null;
  }
  const [first] = contracts;
  const last = contracts.at(-1);
  if (first === undefined || last === undefined) {
    return null;
  }
  const firstRaw =
    Math.round(
      ((first.last_price * exchangeRate) / DIESEL_LITERS_PER_METRIC_TON) * 100
    ) / 100;
  const lastRaw =
    Math.round(
      ((last.last_price * exchangeRate) / DIESEL_LITERS_PER_METRIC_TON) * 100
    ) / 100;
  const firstTotal = pumpPriceComponents(
    firstRaw,
    regionId,
    first.duty_at_utc_ymd
  ).total;
  const lastTotal = pumpPriceComponents(
    lastRaw,
    regionId,
    last.duty_at_utc_ymd
  ).total;

  return {
    diffNok: lastTotal - firstTotal,
    firstMonth: first.contract_month,
    lastMonth: last.contract_month,
  };
};

export const DieselPricesStream = async ({
  regionId,
}: {
  regionId: RegionId;
}) => {
  const data = await getDieselPricesData();
  const region = getRegionPriceProfile(regionId);
  const currentPrice = data.current;
  const { brent_historical, contracts, historical } = data;
  const exchangeRate = data.exchange_rate.usd_nok;
  const hasLive = currentPrice !== null;
  const rawPrice = currentPrice?.price_nok_liter ?? null;
  await connection();
  const dutyReferenceDate = getOsloDutyDate(new Date());
  const priceNokLiterPlusDuties =
    rawPrice === null
      ? null
      : rawPlusPublicDutiesNokPerLiter(rawPrice, dutyReferenceDate);
  const currentPumpTotal =
    rawPrice === null
      ? null
      : pumpPriceComponents(rawPrice, regionId, dutyReferenceDate).total;

  const { latestObservedDate, ninetyDayAvgPumpNok, weeklyPumpDeltaNok } =
    computeHistoricalStats(historical, regionId, currentPumpTotal);
  const forwardDirection = computeForwardDirection(
    contracts,
    exchangeRate,
    regionId
  );

  const forecastBlock: ReactNode =
    hasLive && exchangeRate !== null && contracts.length > 0 ? (
      <FuturesForecast
        contracts={contracts}
        exchangeRate={exchangeRate}
        exchangeDate={data.exchange_rate.date}
        regionId={regionId}
      />
    ) : (
      <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
        Prisene for månedene fremover er ikke tilgjengelige akkurat nå fordi
        terminkurser eller valutakurs mangler. Prøv igjen senere.
      </div>
    );

  return (
    <main>
      {hasLive ? (
        <PriceHero
          changePercent={currentPrice.change_percent}
          dutyReferenceDate={dutyReferenceDate}
          exchangeSource={data.exchange_rate.source}
          forwardDirection={forwardDirection}
          marketDate={data.market_date ?? ""}
          ninetyDayAvgPumpNok={ninetyDayAvgPumpNok}
          priceNokLiter={currentPrice.price_nok_liter}
          priceNokLiterPlusDuties={priceNokLiterPlusDuties}
          priceUsdMt={currentPrice.price_usd_mt}
          regionId={regionId}
          weeklyPumpDeltaNok={weeklyPumpDeltaNok}
        />
      ) : (
        <PriceHeroUnavailable fetchedAt={data.fetched_at} regionId={regionId} />
      )}

      {/* Section 2: Price composition (90d chart + breakdown) */}
      <section
        id="priser"
        className="border-t border-border bg-secondary/45 py-14 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="mb-2.5 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Hva består dieselprisen av?
            </h2>
            <p className="text-muted-foreground">
              Slik bygger råvarepris, avgifter og regionalt påslag opp den
              veiledende literprisen {region.inRegionPhrase}. Modellen regner
              med fossil diesel — innblanding av biodrivstoff kan gi andre
              avgifter.
            </p>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-5">
            <div className="h-full lg:col-span-3">
              <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 md:p-7">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="mb-1 text-lg font-semibold text-foreground">
                      Siste 90 dager ({region.shortLabel})
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Avgiftsendringer vises fra datoen de trådte i kraft.
                    </p>
                  </div>
                  {latestObservedDate ? (
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
                      Siste børsdag: {formatNbShortDate(latestObservedDate)}
                    </span>
                  ) : null}
                </div>
                {historical.length > 0 ? (
                  <PriceChart data={historical} regionId={regionId} />
                ) : (
                  <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                    Prishistorikken er midlertidig utilgjengelig.
                  </div>
                )}
              </div>
            </div>

            <div className="h-full lg:col-span-2">
              {rawPrice === null ? (
                <div className="flex h-full items-center justify-center rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground md:p-7">
                  Prisfordelingen kan ikke beregnes akkurat nå fordi råvarepris
                  eller valutakurs mangler.
                </div>
              ) : (
                <TaxBreakdown
                  dutyReferenceDate={dutyReferenceDate}
                  rawPrice={rawPrice}
                  regionId={regionId}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Forward market expectations */}
      <section
        id="fremover"
        className="border-t border-border bg-background py-14 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="mb-2.5 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Hva markedet venter fremover
            </h2>
            <p className="text-muted-foreground">
              Børsprisen for diesel levert de neste månedene, omregnet til
              veiledende literpris med vedtatte avgifter for hver måned. Ikke en
              spådom eller prisgaranti.
            </p>
          </div>
          {forecastBlock}
        </div>
      </section>

      {/* Section 4: Use-case comparison & fill calculator (drivers + fleet owners) */}
      <section
        id="bruksomrader"
        className="border-t border-border bg-secondary/45 py-14 md:py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="mb-2.5 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Autodiesel, anlegg og fiske
            </h2>
            <p className="text-muted-foreground">
              Samme råvare gir ulik literpris avhengig av bruksområde. Bytt
              mellom inkl. og eks. MVA, eller se hva en fylling utgjør for
              personbil og lastebil.
            </p>
          </div>
          <DieselUseCaseComparison
            dutyReferenceDate={dutyReferenceDate}
            marketDate={data.market_date}
            rawPriceNokPerLiter={rawPrice}
            regionId={regionId}
          />
        </div>
      </section>

      {/* Section 5: Distribution & Regional differences */}
      <section id="distribusjon">
        <RegionalMargins selectedRegionId={regionId} />
      </section>

      {/* Section 6: Norwegian diesel duties */}
      <section id="avgifter">
        <TaxExplainer
          dutyReferenceDate={dutyReferenceDate}
          rawPrice={rawPrice}
          regionId={regionId}
        />
      </section>

      {/* Section 7: Deep dive — Gasoil vs Brent & How the market works */}
      <section className="border-t border-border bg-background py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="mb-2.5 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Følger dieselråvaren oljeprisen?
            </h2>
            <p className="text-muted-foreground">
              Dieselråvare (gasoil) og råolje (Brent) handles i hvert sitt
              marked. Standardvisningen viser prosentvis utvikling fra start
              slik at du lett ser når diesel blir dyrere eller billigere enn
              selve råoljen.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            {historical.length > 1 && brent_historical.length > 1 ? (
              <DieselBrentLogChart
                brent={brent_historical}
                historical={historical}
              />
            ) : (
              <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
                Sammenligningen er midlertidig utilgjengelig fordi oppdaterte
                kurser for gasoil eller Brent mangler.
              </div>
            )}
            <p className="mt-4 text-xs text-muted-foreground">
              Kilde: ICE via TradingView (veiledende, forsinkede råvarekurser).
              Grafen slutter på siste felles børsdag.
            </p>
          </div>

          <div className="mt-12 max-w-3xl">
            <h3 className="mb-4 text-xl font-bold tracking-tight text-foreground md:text-2xl">
              Hvordan fungerer dieselmarkedet?
            </h3>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Råvareprisen på diesel i Europa følger hovedsakelig{" "}
                <strong className="text-foreground">
                  ICE (Intercontinental Exchange)
                </strong>
                , der det handles «gasoil» — den europeiske referansen for
                diesel. Råolje som Brent påvirker retningen over tid, men
                raffineringskapasitet, lager og etterspørsel gjør at
                dieselråvaren kan bevege seg annerledes enn oljeprisen.
              </p>
              <p>
                Børskursen oppgis i{" "}
                <strong className="text-foreground">dollar per tonn</strong>. Vi
                regner om fra tonn til liter med standardtettheten{" "}
                {DIESEL_STANDARD_DENSITY_NB} kg/l (
                {DIESEL_LITERS_PER_METRIC_TON_NB} liter per tonn) og bruker
                Norges Banks siste publiserte USD/NOK-kurs på eller før
                børsdagen.
              </p>
              {hasLive && rawPrice !== null ? (
                <p data-nosnippet>
                  Siste børsnotering for kontrakten med nærmeste levering er{" "}
                  <strong className="text-foreground tabular-nums">
                    {Math.round(currentPrice.price_usd_mt).toLocaleString(
                      "nb-NO"
                    )}{" "}
                    USD per tonn
                  </strong>
                  , tilsvarende ca.{" "}
                  <strong className="text-foreground tabular-nums">
                    {formatNbKr(rawPrice, 2)} kr/l
                  </strong>{" "}
                  i ren råvarekostnad. Velg region øverst på siden for å se
                  hvordan avgifter og påslag slår ut der du kjører.
                </p>
              ) : (
                <p>
                  Omregning til kroner per liter krever både oppdatert børskurs
                  og valutakurs fra Norges Bank.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
