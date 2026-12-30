import { Header } from "@/components/header";
import { HomeNewsHighlight } from "@/components/home-news-highlight";
import type { RegionId } from "@/lib/regional-price-model";

import { DieselPricesStream } from "./diesel-prices-stream";

export const RegionDieselShell = ({ regionId }: { regionId: RegionId }) => (
  <div className="min-h-screen bg-background">
    <Header selectedRegionId={regionId} />
    <DieselPricesStream regionId={regionId} />
    <HomeNewsHighlight />
  </div>
);
