"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { regionPath } from "@/lib/region-route";
import { REGION_PRICE_PROFILES } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";

interface HeaderRegionSelectProps {
  selectedRegionId: RegionId;
}

export const HeaderRegionSelect = ({
  selectedRegionId,
}: HeaderRegionSelectProps) => {
  const router = useRouter();
  const hasPrefetchedRef = useRef(false);

  const prefetchRegions = useCallback(() => {
    if (hasPrefetchedRef.current) {
      return;
    }
    hasPrefetchedRef.current = true;
    for (const region of REGION_PRICE_PROFILES) {
      if (region.id !== selectedRegionId) {
        router.prefetch(regionPath(region.id));
      }
    }
  }, [router, selectedRegionId]);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        prefetchRegions();
      }
    },
    [prefetchRegions]
  );

  const onRegionChange = useCallback(
    (value: string) => {
      router.push(regionPath(value as RegionId));
    },
    [router]
  );

  return (
    <div className="flex min-w-0 max-w-[min(100%,11.5rem)] items-center gap-2 sm:max-w-[13rem] md:max-w-none">
      <span
        className="hidden font-medium text-muted-foreground text-sm lg:inline"
        id="region-select-label"
      >
        Region
      </span>
      <Select
        onOpenChange={onOpenChange}
        onValueChange={onRegionChange}
        value={selectedRegionId}
      >
        <SelectTrigger
          aria-label="Velg region"
          className="min-w-0 flex-1 bg-background"
          onFocus={prefetchRegions}
          onPointerEnter={prefetchRegions}
          size="sm"
        >
          <SelectValue placeholder="Velg region" />
        </SelectTrigger>
        <SelectContent>
          {REGION_PRICE_PROFILES.map((region) => (
            <SelectItem key={region.id} value={region.id}>
              {region.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
