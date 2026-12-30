import { Suspense } from "react";

import { Header } from "@/components/header";
import { HomeNewsHighlight } from "@/components/home-news-highlight";
import type { RegionId } from "@/lib/regional-price-model";

import { DieselPageSkeleton } from "./diesel-page-skeleton";
import { DieselPricesStream } from "./diesel-prices-stream";

export const RegionDieselShell = ({ regionId }: { regionId: RegionId }) => (
  <div className="min-h-screen bg-background">
    <Header selectedRegionId={regionId} />
    <Suspense fallback={<DieselPageSkeleton />}>
      <DieselPricesStream regionId={regionId} />
    </Suspense>
    <HomeNewsHighlight />
  </div>
);
