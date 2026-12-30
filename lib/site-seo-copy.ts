import { getRegionPriceProfile } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";

export const NATIONAL_SITE_SUMMARY_DESCRIPTION =
  "Hva koster diesel i Norge nå, og hvorfor? Veiledende literpris med avgifter, europeisk børspris og hva markedet venter fremover — for bilister og flåteeiere.";

export const siteSummaryDescriptionForRegion =
  function siteSummaryDescriptionForRegion(regionId: RegionId): string {
    if (regionId === "national") {
      return NATIONAL_SITE_SUMMARY_DESCRIPTION;
    }
    const { inRegionPhrase } = getRegionPriceProfile(regionId);
    return `Veiledende dieselpris ${inRegionPhrase}, offentlige avgifter, børspris på råvare og hva markedet venter fremover — for bilister og flåteeiere.`;
  };
