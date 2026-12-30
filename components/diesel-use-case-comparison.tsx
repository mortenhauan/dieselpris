"use client";

import Link from "next/link";
import { useState } from "react";

import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import {
  estimateComparisonPriceNokPerLiter,
  getAnleggsdieselRates,
  getFiskeFjerneFarvannRates,
  getFiskeKunNaereFarvannRates,
  getFiskeNaereOgFjerneFarvannRates,
  getPumpPriceRates,
  pumpPriceComponents,
  ROAD_DIESEL_2027_RATES,
} from "@/lib/pump-price-model";
import type { ComparisonDieselRates } from "@/lib/pump-price-model";
import { getRegionPriceProfile } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";
import { cn } from "@/lib/utils";

const VOLUME_OPTIONS = [
  { label: "1 liter", liters: 1 },
  { label: "60 l (personbil)", liters: 60 },
  { label: "400 l (lastebil)", liters: 400 },
  { label: "1\u00A0000 l", liters: 1000 },
] as const;

const TH =
  "text-left py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground border-b border-border";
const TD = "py-3.5 px-4 border-b border-border text-sm";

interface UseCaseRow {
  label: string;
  rates: ComparisonDieselRates;
  totalInclVat: number | null;
}

export const DieselUseCaseComparison = ({
  dutyReferenceDate,
  marketDate,
  rawPriceNokPerLiter,
  regionId,
}: {
  dutyReferenceDate: string;
  marketDate?: string | null;
  rawPriceNokPerLiter: number | null;
  regionId: RegionId;
}) => {
  const [includeVat, setIncludeVat] = useState(true);
  const [liters, setLiters] = useState<number>(1);

  const region = getRegionPriceProfile(regionId);
  const auto = getPumpPriceRates(dutyReferenceDate);
  const autoTotal =
    rawPriceNokPerLiter === null
      ? null
      : pumpPriceComponents(rawPriceNokPerLiter, regionId, dutyReferenceDate)
          .total;

  const est = (r: ComparisonDieselRates): number | null =>
    rawPriceNokPerLiter === null
      ? null
      : estimateComparisonPriceNokPerLiter(
          rawPriceNokPerLiter,
          r,
          regionId,
          dutyReferenceDate
        );

  const is2027OrLater =
    dutyReferenceDate >= ROAD_DIESEL_2027_RATES.effectiveFrom;
  const anlegg = getAnleggsdieselRates(dutyReferenceDate);
  const fjerne = getFiskeFjerneFarvannRates(dutyReferenceDate);
  const naereOgFjerne = getFiskeNaereOgFjerneFarvannRates(dutyReferenceDate);
  const kunNaere = getFiskeKunNaereFarvannRates(dutyReferenceDate);

  const fishingRows: UseCaseRow[] = is2027OrLater
    ? [{ label: "Fiske og fangst", rates: fjerne, totalInclVat: est(fjerne) }]
    : [
        {
          label: "Fiske, fjerne farvann",
          rates: fjerne,
          totalInclVat: est(fjerne),
        },
        {
          label: "Fiske, nære og fjerne farvann",
          rates: naereOgFjerne,
          totalInclVat: est(naereOgFjerne),
        },
        {
          label: "Fiske, kun nære farvann",
          rates: kunNaere,
          totalInclVat: est(kunNaere),
        },
      ];

  const rows: UseCaseRow[] = [
    { label: "Autodiesel (vei)", rates: auto, totalInclVat: autoTotal },
    { label: "Anleggsdiesel", rates: anlegg, totalInclVat: est(anlegg) },
    ...fishingRows,
  ];

  const displayAmount = (totalInclVat: number | null, mvaRate: number) => {
    if (totalInclVat === null) {
      return "—";
    }
    const perLiter = includeVat ? totalInclVat : totalInclVat / (1 + mvaRate);
    if (liters === 1) {
      return `${formatNbKr(perLiter, 2)} kr/l`;
    }
    const total = perLiter * liters;
    return `${Math.round(total).toLocaleString("nb-NO")} kr`;
  };

  const vatSuffix = includeVat ? "inkl. 25 % MVA" : "eks. MVA";
  const formattedDutyDate = formatNbShortDate(dutyReferenceDate);
  const formattedMarketDate = marketDate ? formatNbShortDate(marketDate) : null;

  return (
    <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="mb-1 text-lg font-semibold text-foreground">
            Samme råvare, ulike avgifter ({region.shortLabel})
          </h3>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Bygger på siste børspris
            {formattedMarketDate ? ` (${formattedMarketDate})` : ""} og samme
            modellerte påslag for {region.label}. Forskjellen er hvilke
            offentlige avgiftssatser som gjelder per bruksområde.{" "}
            <Link
              className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
              href="/nyheter/dieselavgifter-2027-vedtatt"
            >
              Les om 2027-satsene
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <fieldset className="inline-flex rounded-lg border border-border bg-secondary/50 p-1">
            <legend className="sr-only">Velg visning med eller uten MVA</legend>
            <button
              type="button"
              onClick={() => {
                setIncludeVat(true);
              }}
              aria-pressed={includeVat}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                includeVat
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Inkl. MVA
            </button>
            <button
              type="button"
              onClick={() => {
                setIncludeVat(false);
              }}
              aria-pressed={!includeVat}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                includeVat
                  ? "text-muted-foreground hover:text-foreground"
                  : "bg-primary text-primary-foreground shadow-xs"
              )}
            >
              Eks. MVA
            </button>
          </fieldset>
        </div>
      </div>

      {/* Volume selector pills for drivers & fleet owners */}
      <fieldset className="mb-5 flex flex-wrap items-center gap-2">
        <legend className="sr-only">Velg fyllingsmengde</legend>
        <span className="mr-1 text-xs font-medium text-muted-foreground">
          Vis kostnad for:
        </span>
        {VOLUME_OPTIONS.map((option) => (
          <button
            key={option.liters}
            type="button"
            onClick={() => {
              setLiters(option.liters);
            }}
            aria-pressed={liters === option.liters}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              liters === option.liters
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        ))}
      </fieldset>

      {/* Mobile stacked cards (no horizontal scroll) */}
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-xl border border-border bg-secondary/30 p-4"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold text-foreground">{row.label}</p>
              <p className="text-base font-bold tabular-nums text-foreground">
                {displayAmount(row.totalInclVat, row.rates.mvaRate)}
              </p>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground tabular-nums">
              <span>
                Veibruksavgift: {formatNbKr(row.rates.veibruks, 2)} kr/l
              </span>
              <span>CO₂-avgift: {formatNbKr(row.rates.co2, 2)} kr/l</span>
              <span>({vatSuffix})</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border md:block">
        <table className="w-full text-foreground">
          <thead>
            <tr className="bg-secondary/40">
              <th className={TH}>Bruksområde</th>
              <th className={`${TH} text-right tabular-nums`}>
                Veibruksavgift
              </th>
              <th className={`${TH} text-right tabular-nums`}>CO₂-avgift</th>
              <th className={`${TH} text-right tabular-nums`}>
                {liters === 1
                  ? `Veiledende pris (${vatSuffix})`
                  : `${liters.toLocaleString("nb-NO")} l (${vatSuffix})`}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="last:[&>td]:border-b-0">
                <td className={`${TD} font-medium`}>{row.label}</td>
                <td
                  className={`${TD} text-right tabular-nums text-muted-foreground`}
                >
                  {formatNbKr(row.rates.veibruks, 2)} kr/l
                </td>
                <td
                  className={`${TD} text-right tabular-nums text-muted-foreground`}
                >
                  {formatNbKr(row.rates.co2, 2)} kr/l
                </td>
                <td className={`${TD} text-right font-semibold tabular-nums`}>
                  {displayAmount(row.totalInclVat, row.rates.mvaRate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Satser per {formattedDutyDate}.{" "}
        {includeVat
          ? "Tallene inkluderer 25 % MVA på råvare, påslag og avgifter."
          : "Tallene er vist ekskl. 25 % MVA (relevant for MVA-pliktige flåteeiere og næringskjøp)."}{" "}
        {is2027OrLater ? (
          <>
            Fra 1. januar 2027 er drivstoff til fiske og fangst fritatt for
            CO₂-avgift.{" "}
          </>
        ) : (
          <>
            Fra 1. januar 2027 bortfaller de tre fiskesatsene og drivstoff til
            fiske og fangst fritas for CO₂-avgift.{" "}
          </>
        )}
        <Link
          className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
          href="/nyheter/fiskeflaten-co2-kompensasjon-dokumentasjon-2027"
        >
          Les om fritaket
        </Link>
        {" · "}
        <a
          className="text-foreground underline underline-offset-2 hover:text-primary"
          href="https://www.regjeringen.no/no/tema/okonomi-og-budsjett/skatter-og-avgifter/skatte-og-avgiftssatser/avgiftssatser-2027/id3173439/"
          rel="noopener noreferrer"
          target="_blank"
        >
          Regjeringen
        </a>
        {" · "}
        <a
          className="text-foreground underline underline-offset-2 hover:text-primary"
          href="https://www.skatteetaten.no/bedrift-og-organisasjon/avgifter/saravgifter/om/mineralske-produkter/"
          rel="noopener noreferrer"
          target="_blank"
        >
          Skatteetaten
        </a>
        .
      </p>
    </div>
  );
};
