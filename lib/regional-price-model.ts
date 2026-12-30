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

/**
 * Calibrated against SSB Table 09654 national monthly diesel averages vs. ICE ULS1 + fossil duties
 * (Dec 2025–Nov 2026 implied spread ~3.85–3.90 kr/l ex MVA). Regional offsets are illustrative
 * teaching assumptions, not official regional margin statistics.
 */
export const NATIONAL_DISTRIBUTION_MARGIN_NOK_PER_LITER = 3.8 as const;

export const REGION_PRICE_PROFILES: readonly RegionPriceProfile[] = [
  {
    distributionNokPerLiter: NATIONAL_DISTRIBUTION_MARGIN_NOK_PER_LITER,
    factors: [
      "Brukes som standard når ingen bestemt landsdel er valgt.",
      "Dekker modellert lager, frakt, biodrivstoffinnblanding, drift og kjedemargin.",
      "Et forenklet modellanslag før MVA — ikke en målt bruttomargin fra stasjoner.",
    ],
    id: "national",
    inRegionPhrase: "i Norge",
    label: "Hele Norge",
    shortLabel: "Norge",
    summary:
      "Nasjonalt referanseanslag i prismodellen, kalibrert mot historisk spenn mellom børspris og SSBs landssnitt.",
  },
  {
    distributionNokPerLiter: 3.5,
    factors: [
      "Tett mellom stasjonene gir ofte hardere lokal priskonkurranse.",
      "Høy trafikk og kort vei fra større terminaler kan gi lavere kostnad per liter.",
      "Prisen kan fortsatt variere flere kroner mellom kjeder, bydeler og ukedager.",
    ],
    id: "ost",
    inRegionPhrase: "på Østlandet",
    label: "Østlandet",
    shortLabel: "Østlandet",
    summary:
      "Lavest modellert påslag i områder med mange stasjoner, høy omsetning og tett lokal konkurranse.",
  },
  {
    distributionNokPerLiter: 3.7,
    factors: [
      "Kyst- og ferietrafikk kan gi større prisutslag i perioder.",
      "Tett konkurranse i byområdene, lengre avstander i indre strøk.",
      "Lokale kampanjer og hvilke kjeder som finnes i området betyr ofte mer enn landsdel alene.",
    ],
    id: "sor",
    inRegionPhrase: "på Sørlandet",
    label: "Sørlandet",
    shortLabel: "Sørlandet",
    summary:
      "Modellert påslag rett under landsanslaget, men lokale prissykluser og sesongtrafikk gir store utslag.",
  },
  {
    distributionNokPerLiter: 3.8,
    factors: [
      "Byområder kan ha sterk konkurranse og tydelige prisfall mellom prisløft.",
      "Fjorder, ferger og mer krevende logistikk kan trekke kostnaden opp utenfor byene.",
      "Prisforskjellen mellom nabostasjoner kan fortsatt være stor samme dag.",
    ],
    id: "vest",
    inRegionPhrase: "på Vestlandet",
    label: "Vestlandet",
    shortLabel: "Vestlandet",
    summary:
      "Modellert på linje med landsanslaget — store forskjeller mellom byområder og fjord- og kystlogistikk.",
  },
  {
    distributionNokPerLiter: 4,
    factors: [
      "Lengre avstander og færre konkurrerende stasjoner kan gi svakere pristrykk.",
      "Byområder ligger ofte merkbart lavere enn distriktene i samme region.",
      "Vær, vinterdrift og lokal logistikk kan gi ekstra utslag.",
    ],
    id: "midt",
    inRegionPhrase: "i Midt-Norge",
    label: "Midt-Norge",
    shortLabel: "Midt-Norge",
    summary:
      "Litt høyere modellert påslag enn landsanslaget, særlig i distriktene utenfor byene.",
  },
  {
    distributionNokPerLiter: 4.4,
    factors: [
      "Færre stasjoner og svakere lokal konkurranse gjør at prisene ofte presses mindre ned mellom prisløft.",
      "Lange transportetapper gir høyere logistikkostnader per liter.",
      "Vær, vinterkvalitet og regularitet i transporten kan gi større variasjon enn sørpå.",
    ],
    id: "nord",
    inRegionPhrase: "i Nord-Norge",
    label: "Nord-Norge",
    shortLabel: "Nord-Norge",
    summary:
      "Høyest modellert påslag på grunn av svakere lokal konkurranse, lange avstander og krevende logistikk.",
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
