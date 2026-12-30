"use client";

import dynamic from "next/dynamic";

import type { FuturesForecastCanvasProps } from "@/components/futures-forecast-canvas";

const LazyFuturesForecastCanvas = dynamic(
  () =>
    import("@/components/futures-forecast-canvas").then(
      (mod) => mod.FuturesForecastCanvas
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

export const FuturesForecastChart = (props: FuturesForecastCanvasProps) => (
  <LazyFuturesForecastCanvas {...props} />
);
