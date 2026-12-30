import {
  ArrowRight,
  Info,
  MapPin,
  Store,
  TrendingUp,
  Truck,
} from "lucide-react";
import Link from "next/link";

import { formatNbKr } from "@/lib/format-nb";
import { regionPath } from "@/lib/region-route";
import { REGION_PRICE_PROFILES } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";
import { cn } from "@/lib/utils";

const marginComponents = [
  {
    description:
      "Konkurransetilsynet peker på at lokal konkurranse avgjør hvor langt prisene presses ned mellom nasjonale prisløft.",
    icon: TrendingUp,
    impact: "Ofte viktigst",
    title: "Lokal konkurranse",
  },
  {
    description:
      "Lengre transport, ferger og mer krevende logistikk gir høyere kostnad per liter utenfor de største markedene.",
    icon: Truck,
    impact: "Mer utslag i distriktene",
    title: "Avstand og logistikk",
  },
  {
    description:
      "Ubetjente stasjoner og lavpriskjeder ligger ofte lavere enn betjente stasjoner langs hovedveiene.",
    icon: Store,
    impact: "Varierer med kjede",
    title: "Stasjonstype",
  },
  {
    description:
      "Konkurransetilsynet måler ofte 5–6 kroner i prisforskjell gjennom samme uke — langt mer enn forskjellen mellom landsdeler.",
    icon: MapPin,
    impact: "Opptil 5–6 kr i uka",
    title: "Tidspunkt",
  },
];

interface RegionalMarginsProps {
  selectedRegionId: RegionId;
}

const regionCardCtaLabel = (
  regionId: RegionId,
  shortLabel: string,
  isSelected: boolean
): string => {
  if (isSelected) {
    return regionId === "national"
      ? "Viser nasjonalt anslag"
      : "Viser anslag for denne regionen";
  }
  return regionId === "national"
    ? "Vis nasjonalt anslag"
    : `Vis tall for ${shortLabel}`;
};

export const RegionalMargins = ({ selectedRegionId }: RegionalMarginsProps) => (
  <section className="border-t border-border bg-background py-14 md:py-20">
    <div className="mx-auto max-w-6xl px-6">
      <div className="mb-10 max-w-3xl">
        <h2 className="mb-2.5 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Distribusjon og regionale forskjeller
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          Mellom børspris og pumpepris ligger lager, transport, kostnader til
          biodrivstoffinnblanding, drift og kjedens bruttomargin. Det finnes
          ingen offentlig statistikk for bruttomargin per landsdel — tallene
          under er forenklede modellanslag for å illustrere regionale
          forskjeller. Velg en region for å oppdatere beregningene på siden.
        </p>
      </div>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {marginComponents.map((component) => (
          <div
            key={component.title}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="mb-3.5 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <component.icon className="size-5" aria-hidden />
            </div>
            <h3 className="mb-1 font-semibold text-foreground">
              {component.title}
            </h3>
            <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
              {component.description}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              {component.impact}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REGION_PRICE_PROFILES.map((region) => {
          const isSelected = region.id === selectedRegionId;
          return (
            <Link
              key={region.id}
              href={regionPath(region.id)}
              aria-current={isSelected ? "page" : undefined}
              className={cn(
                "group flex flex-col justify-between rounded-2xl border p-6 transition-colors",
                isSelected
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "border-border bg-card hover:border-primary/40 hover:bg-secondary/30"
              )}
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">
                      {region.label}
                    </h3>
                    {isSelected ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                        Valgt
                      </span>
                    ) : null}
                  </div>
                  <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold tabular-nums text-foreground">
                    Anslag {formatNbKr(region.distributionNokPerLiter, 2)} kr/l
                    før MVA
                  </span>
                </div>
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                  {region.summary}
                </p>
                <ul className="space-y-1.5">
                  {region.factors.map((factor) => (
                    <li
                      key={factor}
                      className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                    >
                      <span className="mt-0.5 text-primary/50">•</span>
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex items-center gap-1 text-xs font-semibold text-primary">
                <span>
                  {regionCardCtaLabel(region.id, region.shortLabel, isSelected)}
                </span>
                {isSelected ? null : (
                  <ArrowRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-secondary/45 p-6">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Info className="size-4" aria-hidden />
          </div>
          <div className="text-sm text-muted-foreground">
            <h3 className="mb-2 font-semibold text-foreground">
              Hvorfor kan prisen på din stasjon avvike?
            </h3>
            <p className="mb-3 max-w-3xl leading-relaxed">
              Modellen bruker én europeisk børsreferanse, nasjonale
              avgiftssatser for fossil diesel og ett anslått påslag per region.
              Pumpeprisen du møter langs veien avviker ofte fordi:
            </p>
            <ul className="grid gap-1.5 text-xs leading-relaxed sm:grid-cols-2">
              <li>
                • Stasjonen kjøper inn og justerer prisen til andre tidspunkter
                enn siste børsdag.
              </li>
              <li>
                • Lokal priskonkurranse, kjede og kampanjer gir store daglige
                utslag.
              </li>
              <li>
                • Faktisk frakt, margin og stasjonstype varierer mer enn ett
                regionalt snitt.
              </li>
              <li>
                • Innblanding av biodrivstoff påvirker avgiftsgrunnlaget per
                liter.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
);
