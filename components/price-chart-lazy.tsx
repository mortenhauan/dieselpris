"use client";

import dynamic from "next/dynamic";

import type { PriceChartCanvasProps } from "@/components/price-chart-canvas";

const LazyPriceChartCanvas = dynamic(
  () =>
    import("@/components/price-chart-canvas").then(
      (mod) => mod.PriceChartCanvas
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

export const PriceChartLazy = (props: PriceChartCanvasProps) => (
  <LazyPriceChartCanvas {...props} />
);
