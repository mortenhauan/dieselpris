"use client";

import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  Minus,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

import { InfoPopover } from "@/components/info-popover";
import {
  DIESEL_LITERS_PER_METRIC_TON_NB,
  DIESEL_STANDARD_DENSITY_NB,
} from "@/lib/diesel-prices-payload";
import {
  formatNbKr,
  formatNbPercent,
  formatNbShortDate,
  formatNbUsdPerTon,
} from "@/lib/format-nb";
import { pumpPriceComponents } from "@/lib/pump-price-model";
import {
  DEFAULT_REGION_ID,
  getRegionPriceProfile,
} from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";
import { cn } from "@/lib/utils";

export interface ForwardDirectionSummary {
  firstMonth: string;
  lastMonth: string;
  diffNok: number;
}

interface PriceHeroProps {
  priceUsdMt: number;
  priceNokLiter: number | null;
  priceNokLiterPlusDuties: number | null;
  changePercent: number;
  dutyReferenceDate: string;
  marketDate: string;
  seoIntro?: string;
  regionId?: RegionId;
  weeklyPumpDeltaNok?: number | null;
  ninetyDayAvgPumpNok?: number | null;
  forwardDirection?: ForwardDirectionSummary | null;
  isLoading?: boolean;
  exchangeSource?: string;
}

const rawNokSourceLine = function rawNokSourceLine(
  exchangeSource?: string
): string {
  if (exchangeSource?.includes("Norges Bank")) {
    return "Valutakursen er fra Norges Bank (siste publiserte USD/NOK på eller før børsdagen).";
  }
  if (exchangeSource?.trim()) {
    return `Valutakilde: ${exchangeSource.trim()}.`;
  }
  return "Valutakurs er midlertidig utilgjengelig, så omregning til kroner vises ikke akkurat nå.";
};

const exchangeRateBadge = function exchangeRateBadge(
  exchangeSource?: string
): string {
  if (exchangeSource?.includes("Norges Bank")) {
    return "USD/NOK fra Norges Bank";
  }
  if (exchangeSource?.trim()) {
    return exchangeSource.trim();
  }
  return "USD/NOK";
};

const formatSignedKrPerLiter = function formatSignedKrPerLiter(
  delta: number
): string {
  const rounded = Math.round(delta * 100) / 100;
  if (rounded === 0) {
    return "uendret";
  }
  const sign = rounded > 0 ? "+" : "−";
  return `${sign}${formatNbKr(Math.abs(rounded), 2)}\u00A0kr/l`;
};

const DailyUsdChangeBadge = ({
  changePercent,
  className,
}: {
  changePercent: number;
  className?: string;
}) => {
  const rounded = Math.round(changePercent * 100) / 100;
  const isUp = rounded > 0;
  const isDown = rounded < 0;
  const formatted = `${isUp ? "+" : ""}${formatNbPercent(rounded, 2)}`;

  let toneClass = "bg-secondary text-muted-foreground";
  let Icon = Minus;
  if (isUp) {
    toneClass = "bg-red-500/12 text-red-700";
    Icon = ArrowUpRight;
  } else if (isDown) {
    toneClass = "bg-emerald-500/12 text-emerald-700";
    Icon = ArrowDownRight;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums",
        toneClass,
        className
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span>{rounded === 0 ? "0,00\u00A0%" : formatted}</span>
      <span className="font-normal opacity-80">i USD</span>
    </span>
  );
};

const Duty2027NoticeBanner = ({
  dutyReferenceDate,
}: {
  dutyReferenceDate: string;
}) => {
  if (dutyReferenceDate < "2026-12-15" || dutyReferenceDate > "2027-01-15") {
    return null;
  }
  const is2027Active = dutyReferenceDate >= "2027-01-01";
  return (
    <Link
      href="/nyheter/dieselavgifter-2027-vedtatt"
      className="group mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm transition-colors hover:border-primary/35 hover:bg-primary/10"
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-accent sm:mt-0" />
        <p className="text-foreground">
          <strong className="font-semibold">
            {is2027Active
              ? "Nye 2027-avgifter gjelder nå:"
              : "Fra 1. januar 2027:"}
          </strong>{" "}
          Særavgiftene på fossil autodiesel går ned 73 øre per liter før MVA
          (ca. 91 øre inkl. MVA).
        </p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary">
        Les saken
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  );
};

const RawCommodityCard = ({
  changePercent,
  exchangeSource,
  formattedMarketDate,
  isLoading,
  priceNokLiter,
  priceUsdMt,
}: {
  changePercent: number;
  exchangeSource?: string;
  formattedMarketDate: string;
  isLoading?: boolean;
  priceNokLiter: number | null;
  priceUsdMt: number;
}) => (
  <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 md:p-7">
    <div>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-muted-foreground">
            Dieselråvare på børs
          </span>
          <InfoPopover
            label="Dieselråvare på børs"
            title="Europeisk referansepris (ICE gasoil)"
          >
            <p>
              Råvareprisen hentes fra den europeiske energibørsen ICE (lavsvovel
              gasoil) i USD per tonn og regnes om til kr/l med standardtetthet{" "}
              {DIESEL_STANDARD_DENSITY_NB} kg/l (
              {DIESEL_LITERS_PER_METRIC_TON_NB} l/tonn).
            </p>
            <p>{rawNokSourceLine(exchangeSource)}</p>
            <p>
              Prosentendringen viser bevegelsen i dollar siden forrige børsdag.
              En svakere krone kan gjøre dieselen dyrere i Norge selv om
              dollarprisen faller.
            </p>
          </InfoPopover>
        </div>
        <DailyUsdChangeBadge changePercent={changePercent} />
      </div>

      {priceNokLiter === null ? (
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "text-4xl font-bold tracking-tight tabular-nums text-foreground md:text-5xl",
              isLoading && "animate-pulse"
            )}
          >
            {Math.round(priceUsdMt).toLocaleString("nb-NO")}
          </span>
          <span className="text-base font-medium text-muted-foreground">
            USD/tonn
          </span>
        </div>
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                "text-4xl font-bold tracking-tight tabular-nums text-foreground md:text-5xl",
                isLoading && "animate-pulse"
              )}
            >
              {formatNbKr(priceNokLiter, 2)}
            </span>
            <span className="text-base font-medium text-muted-foreground">
              kr/l
            </span>
          </div>
          <p className="mt-2 text-sm tabular-nums text-muted-foreground">
            Børspris:{" "}
            <strong className="font-medium text-foreground">
              {formatNbUsdPerTon(priceUsdMt)}
            </strong>
          </p>
        </>
      )}
    </div>

    <div className="mt-6 space-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
      <div className="flex items-center gap-1.5">
        <Clock className="size-3.5 shrink-0" aria-hidden />
        <span>Børsdag {formattedMarketDate}</span>
        {isLoading ? (
          <RefreshCw className="size-3.5 shrink-0 animate-spin" aria-hidden />
        ) : null}
      </div>
      <p>Før avgifter og påslag · {exchangeRateBadge(exchangeSource)}</p>
    </div>
  </div>
);

const ForwardOrDutiesCard = ({
  formattedDutyDate,
  forwardDirection,
  isLoading,
  priceNokLiterPlusDuties,
}: {
  formattedDutyDate: string;
  forwardDirection?: ForwardDirectionSummary | null;
  isLoading?: boolean;
  priceNokLiterPlusDuties: number | null;
}) => {
  if (forwardDirection) {
    return (
      <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 md:p-7">
        <div>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-muted-foreground">
                Markedet fremover
              </span>
              <InfoPopover
                label="Markedet fremover"
                title="Terminkontrakter på børs"
              >
                <p>
                  Viser forskjellen i beregnet literpris mellom første og siste
                  månedskontrakt på ICE-børsen, med vedtatte avgifter for hver
                  måned og dagens valutakurs.
                </p>
                <p>
                  Dette viser hva markedet handler til nå — ikke en spådom eller
                  prisgaranti.
                </p>
              </InfoPopover>
            </div>
            <Calendar className="size-4 text-muted-foreground" aria-hidden />
          </div>

          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                "text-4xl font-bold tracking-tight tabular-nums md:text-5xl",
                forwardDirection.diffNok < 0 && "text-emerald-700",
                forwardDirection.diffNok > 0 && "text-red-700",
                forwardDirection.diffNok === 0 && "text-foreground"
              )}
            >
              {formatSignedKrPerLiter(forwardDirection.diffNok)}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {forwardDirection.firstMonth} → {forwardDirection.lastMonth}
          </p>
        </div>

        <div className="mt-6 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
          {priceNokLiterPlusDuties === null ? null : (
            <p className="tabular-nums">
              Råvare + avgifter (eks. påslag):{" "}
              <strong className="font-medium text-foreground">
                {formatNbKr(priceNokLiterPlusDuties, 2)} kr/l
              </strong>
            </p>
          )}
          <Link
            href="#fremover"
            className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            Se prisene måned for måned
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 md:p-7">
      <div>
        <div className="mb-4 flex items-center gap-1">
          <span className="text-sm font-medium text-muted-foreground">
            Råvare + avgifter
          </span>
          <InfoPopover
            label="Råvare og avgifter"
            title="Før distribusjon og påslag"
          >
            <p>
              Viser råvarepris pluss veibruksavgift, CO₂-avgift og 25 % MVA per{" "}
              {formattedDutyDate}, uten modellert distribusjon eller
              stasjonsmargin.
            </p>
          </InfoPopover>
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "text-4xl font-bold tracking-tight tabular-nums text-foreground md:text-5xl",
              isLoading && "animate-pulse"
            )}
          >
            {priceNokLiterPlusDuties === null
              ? "—"
              : formatNbKr(priceNokLiterPlusDuties, 2)}
          </span>
          <span className="text-base font-medium text-muted-foreground">
            kr/l
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Distribusjon og stasjonens påslag kommer i tillegg.
        </p>
      </div>

      <div className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
        Avgifter per {formattedDutyDate} ·{" "}
        <Link
          href="#distribusjon"
          className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
        >
          Se regionalt påslag
        </Link>
      </div>
    </div>
  );
};

export const PriceHeroUnavailable = ({
  fetchedAt,
  regionId = DEFAULT_REGION_ID,
}: {
  seoIntro?: string;
  fetchedAt: string;
  regionId?: RegionId;
}) => {
  const region = getRegionPriceProfile(regionId);
  const formattedTime = formatNbShortDate(fetchedAt);
  const heading =
    regionId === "national"
      ? "Dieselpris i Norge"
      : `Dieselpris ${region.inRegionPhrase}`;

  return (
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {region.label} · Markedsdata midlertidig utilgjengelig
          </p>
          <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground text-balance md:text-5xl">
            {heading}
          </h1>
          <p className="mb-8 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            Råvareprisen fra den europeiske energibørsen kan ikke hentes akkurat
            nå. Du kan fortsatt se gjeldende avgiftssatser og regionale
            forskjeller lenger ned på siden.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card px-6 py-5 text-sm text-muted-foreground">
          Sist forsøkt hentet: {formattedTime}
        </div>
      </div>
    </section>
  );
};

export const PriceHero = ({
  changePercent,
  dutyReferenceDate,
  exchangeSource,
  forwardDirection,
  isLoading,
  marketDate,
  ninetyDayAvgPumpNok,
  priceNokLiter,
  priceNokLiterPlusDuties,
  priceUsdMt,
  regionId = DEFAULT_REGION_ID,
  weeklyPumpDeltaNok,
}: PriceHeroProps) => {
  const region = getRegionPriceProfile(regionId);
  const formattedMarketDate = formatNbShortDate(marketDate);
  const formattedDutyDate = formatNbShortDate(dutyReferenceDate);
  const pumpParts =
    priceNokLiter === null
      ? null
      : pumpPriceComponents(priceNokLiter, regionId, dutyReferenceDate);
  const taxSharePercent =
    pumpParts && pumpParts.total > 0
      ? ((pumpParts.veibruks + pumpParts.co2 + pumpParts.mva) /
          pumpParts.total) *
        100
      : null;

  const heading =
    regionId === "national"
      ? "Dieselpris i Norge"
      : `Dieselpris ${region.inRegionPhrase}`;

  return (
    <section className="pt-8 pb-12 md:pt-12 md:pb-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-7 max-w-3xl">
          <p className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Børsdag {formattedMarketDate}</span>
            <span aria-hidden>·</span>
            <span>{region.label}</span>
          </p>
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl md:text-5xl">
            {heading}
          </h1>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
            Veiledende literpris beregnet fra europeisk børspris, norske
            avgifter og et modellert påslag {region.inRegionPhrase}. Viser hva
            som driver prisen — ikke prisen på din lokale stasjon.
          </p>
        </div>

        <Duty2027NoticeBanner dutyReferenceDate={dutyReferenceDate} />

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm md:p-8 lg:col-span-5">
            <div>
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-primary-foreground/85">
                    Veiledende pumpepris ({region.shortLabel})
                  </span>
                  <InfoPopover
                    label="Veiledende pumpepris"
                    title="Hvordan literprisen beregnes"
                    tone="primary"
                  >
                    <p>
                      Beregningen legger sammen europeisk råvarepris (ICE
                      gasoil), veibruks- og CO₂-avgift per {formattedDutyDate},
                      et modellert regionalt påslag på{" "}
                      {formatNbKr(region.distributionNokPerLiter, 2)} kr/l før
                      MVA og 25 % MVA på summen.
                    </p>
                    <p>
                      Dette er et veiledende anslag — lokal konkurranse,
                      biodrivstoff og tidspunkt gjør at stasjonsprisen avviker.
                    </p>
                  </InfoPopover>
                </div>
                {taxSharePercent === null ? null : (
                  <span className="shrink-0 rounded-full bg-primary-foreground/15 px-2.5 py-1 text-xs font-medium tabular-nums text-primary-foreground">
                    {taxSharePercent.toFixed(0)}&nbsp;% avgifter
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2">
                <span
                  className={cn(
                    "text-5xl font-bold tracking-tight tabular-nums md:text-6xl",
                    isLoading && "animate-pulse"
                  )}
                >
                  {pumpParts === null ? "—" : formatNbKr(pumpParts.total, 2)}
                </span>
                <span className="text-lg font-medium text-primary-foreground/75">
                  kr/l
                </span>
              </div>

              {pumpParts === null ? (
                <p className="mt-4 text-sm text-primary-foreground/80">
                  Valutakurs utilgjengelig. Råvareprisen i USD vises ved siden
                  av.
                </p>
              ) : (
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-primary-foreground/85">
                  {weeklyPumpDeltaNok !== null &&
                  weeklyPumpDeltaNok !== undefined ? (
                    <span className="tabular-nums">
                      Siste 7 dager:{" "}
                      <strong className="font-semibold text-primary-foreground">
                        {formatSignedKrPerLiter(weeklyPumpDeltaNok)}
                      </strong>
                    </span>
                  ) : null}
                  {ninetyDayAvgPumpNok !== null &&
                  ninetyDayAvgPumpNok !== undefined ? (
                    <span className="tabular-nums">
                      90-dagers snitt:{" "}
                      <strong className="font-semibold text-primary-foreground">
                        {formatNbKr(ninetyDayAvgPumpNok, 2)} kr/l
                      </strong>
                    </span>
                  ) : null}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-primary-foreground/15 pt-4 text-xs text-primary-foreground/80">
              <span>Avgifter per {formattedDutyDate} · Inkl. MVA</span>
              <Link
                href="#priser"
                className="font-medium text-primary-foreground underline underline-offset-4 hover:opacity-90"
              >
                Se fordeling
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <RawCommodityCard
              changePercent={changePercent}
              exchangeSource={exchangeSource}
              formattedMarketDate={formattedMarketDate}
              isLoading={isLoading}
              priceNokLiter={priceNokLiter}
              priceUsdMt={priceUsdMt}
            />
            <ForwardOrDutiesCard
              formattedDutyDate={formattedDutyDate}
              forwardDirection={forwardDirection}
              isLoading={isLoading}
              priceNokLiterPlusDuties={priceNokLiterPlusDuties}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
