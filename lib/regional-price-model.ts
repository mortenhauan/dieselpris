export type RegionId = "national" | "ost" | "sor" | "vest" | "midt" | "nord";

export interface RegionPriceProfile {
  id: RegionId;
  label: string;
  shortLabel: string;
  /** Norwegian preposition + region name, e.g. "i Norge", "på Sørlandet". */
  inRegionPhrase: string;
  distributionNokPerLiter: number;
  summary: string;
  factors: string[];
}

export const DEFAULT_REGION_ID: RegionId = "national";

export const REGION_PRICE_PROFILES: readonly RegionPriceProfile[] = [
  {
    distributionNokPerLiter: 3.5,
    factors: [
      "Nasjonalt beregningseksempel når ingen bestemt landsdel er valgt.",
      "Bruker et fast modellert påslag før MVA — ikke en målt snittpris fra stasjoner.",
    ],
    id: "national",
    inRegionPhrase: "i Norge",
    label: "Hele Norge",
    shortLabel: "Norge",
    summary:
      "Nasjonalt beregningseksempel for distribusjon og påslag i prismodellen.",
  },
  {
    distributionNokPerLiter: 3.2,
    factors: [
      "Tett mellom stasjonene gir ofte hardere lokal priskonkurranse.",
      "Høy trafikk og stort volum kan gi lavere kostnad per liter.",
      "Prisen kan fortsatt variere mye mellom kjeder og bydeler.",
    ],
    id: "ost",
    inRegionPhrase: "på Østlandet",
    label: "Østlandet",
    shortLabel: "Østlandet",
    summary:
      "Ofte lavere påslag i områder med mange stasjoner og høy omsetning.",
  },
  {
    distributionNokPerLiter: 3.35,
    factors: [
      "Kysttrafikk og ferietrafikk kan gi større utslag i perioder.",
      "Noen områder har tett konkurranse, andre har langt mellom stasjonene.",
      "Lokale kampanjer og hvilke kjeder som finnes i området betyr ofte mer enn landsdel alene.",
    ],
    id: "sor",
    inRegionPhrase: "på Sørlandet",
    label: "Sørlandet",
    shortLabel: "Sørlandet",
    summary:
      "Ligger ofte nær det nasjonale anslaget, men påvirkes av sesongtrafikk og lokal konkurranse.",
  },
  {
    distributionNokPerLiter: 3.45,
    factors: [
      "Byområder kan ha sterk konkurranse og lavere påslag.",
      "Fjorder, ferger og mer krevende logistikk kan trekke kostnaden opp andre steder.",
      "Prisforskjellen mellom nabostasjoner kan fortsatt være stor samme dag.",
    ],
    id: "vest",
    inRegionPhrase: "på Vestlandet",
    label: "Vestlandet",
    shortLabel: "Vestlandet",
    summary:
      "Store forskjeller mellom byområder og mer krevende kyst- og fjordlogistikk.",
  },
  {
    distributionNokPerLiter: 3.7,
    factors: [
      "Lengre avstander og færre alternative stasjoner kan gi svakere pristrykk.",
      "Byområder kan ligge lavere enn distriktene i samme region.",
      "Vær, vinterdrift og lokal logistikk kan gi ekstra utslag.",
    ],
    id: "midt",
    inRegionPhrase: "i Midt-Norge",
    label: "Midt-Norge",
    shortLabel: "Midt-Norge",
    summary:
      "Litt høyere modellert påslag enn det nasjonale anslaget, særlig utenfor byene.",
  },
  {
    distributionNokPerLiter: 4.1,
    factors: [
      "Lange transportetapper gir ofte høyere kostnader per liter.",
      "Færre stasjoner og svakere lokal konkurranse kan holde prisene oppe.",
      "Vær og regularitet i transporten kan gi større variasjon enn sørpå.",
    ],
    id: "nord",
    inRegionPhrase: "i Nord-Norge",
    label: "Nord-Norge",
    shortLabel: "Nord-Norge",
    summary:
      "Høyest modellert påslag på grunn av lange avstander og mer krevende logistikk.",
  },
] as const;

export const getRegionPriceProfile = function getRegionPriceProfile(
  regionId?: RegionId
): RegionPriceProfile {
  return (
    REGION_PRICE_PROFILES.find(
      (profile) => profile.id === (regionId ?? DEFAULT_REGION_ID)
    ) ?? REGION_PRICE_PROFILES[0]
  );
};
