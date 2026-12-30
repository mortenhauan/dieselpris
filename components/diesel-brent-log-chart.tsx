"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import type { ChartScaleMode } from "@/components/diesel-brent-log-canvas";
import type { BrentComparisonSeries } from "@/lib/chart-series";
import { formatNbPercent, formatNbShortDate } from "@/lib/format-nb";
import { cn } from "@/lib/utils";

const GASOIL_STROKE = "var(--chart-raw)";
const BRENT_STROKE = "var(--chart-brent)";

const LazyDieselBrentLogCanvas = dynamic(
  () =>
    import("@/components/diesel-brent-log-canvas").then(
      (mod) => mod.DieselBrentLogCanvas
    ),
  {
    loading: () => (
      <div
        className="h-full w-full animate-pulse rounded-xl bg-muted/45 motion-reduce:animate-none"
        aria-hidden
      />
    ),
    ssr: false,
  }
);

const formatSignedPct = function formatSignedPct(v: number): string {
  const rounded = Math.round(v * 10) / 10;
  if (rounded === 0) {
    return "0,0\u00A0%";
  }
  return `${rounded > 0 ? "+" : "−"}${formatNbPercent(Math.abs(rounded), 1)}`;
};

export const DieselBrentLogChart = ({
  series,
}: {
  series: BrentComparisonSeries;
}) => {
  const [mode, setMode] = useState<ChartScaleMode>("indexed");
  const [firstRow] = series.points;
  const lastRow = series.points.at(-1);

  if (series.points.length < 2 || !firstRow || !lastRow) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
        Vi mangler sammenlignbare priser for dieselråvare og råolje i denne
        perioden.
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-foreground tabular-nums">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: GASOIL_STROKE }}
            />
            Gasoil: {formatSignedPct(lastRow.gasoil_pct)}
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-foreground tabular-nums">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: BRENT_STROKE }}
            />
            Brent: {formatSignedPct(lastRow.brent_pct)}
          </span>
          <span className="text-xs text-muted-foreground">
            ({formatNbShortDate(firstRow.date)} –{" "}
            {formatNbShortDate(lastRow.date)})
          </span>
        </div>

        <fieldset className="inline-flex rounded-lg border border-border bg-secondary/50 p-1">
          <legend className="sr-only">
            Velg visning for sammenligningsgraf
          </legend>
          <button
            type="button"
            onClick={() => {
              setMode("indexed");
            }}
            aria-pressed={mode === "indexed"}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              mode === "indexed"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Prosentvis (%)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("log");
            }}
            aria-pressed={mode === "log"}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              mode === "log"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Logaritmisk (kr)
          </button>
        </fieldset>
      </div>

      <div className="h-[240px] w-full sm:h-[300px] md:h-[340px]">
        <LazyDieselBrentLogCanvas mode={mode} series={series} />
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: GASOIL_STROKE }}
          />
          {mode === "indexed"
            ? "Dieselråvare (ICE gasoil), utvikling i NOK"
            : "Venstre akse: ICE gasoil i kr/tonn (logaritmisk)"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: BRENT_STROKE }}
          />
          {mode === "indexed"
            ? "Råolje (Brent), utvikling i NOK"
            : "Høyre akse: Brent råolje i kr/fat (logaritmisk)"}
        </span>
      </div>
    </div>
  );
};
