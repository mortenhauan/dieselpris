export interface NewsSource {
  href: string;
  label: string;
}

export interface NewsIndexEntry {
  category: string;
  intro: string;
  publishedAtIso: string;
  modifiedAtIso?: string;
  updateNote?: string;
  slug: string;
  title: string;
}

const dateFormatter = new Intl.DateTimeFormat("nb-NO", {
  day: "numeric",
  month: "long",
  timeZone: "Europe/Oslo",
  year: "numeric",
});

export const formatNewsDate = function formatNewsDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
};

const entries: NewsIndexEntry[] = [
  {
    category: "Nyhet",
    intro:
      "CO₂-fritaket gjelder fra 1. januar 2027. Kompensasjonen som utbetales samme år, gjelder fisket i 2026 og får varslede krav til dokumentasjon.",
    publishedAtIso: "2026-12-30T09:39:45Z",
    slug: "fiskeflaten-co2-kompensasjon-dokumentasjon-2027",
    title: "Fiskeflåten får CO₂-fritak fra 1. januar",
  },
  {
    category: "Nyhet",
    intro:
      "Fra 1. januar 2027 går særavgiftene på ren fossil autodiesel ned 73 øre per liter før MVA. Se hva det betyr for en fylling på 400 liter.",
    publishedAtIso: "2026-12-21T18:36:22Z",
    slug: "dieselavgifter-2027-vedtatt",
    title: "Stortinget har vedtatt lavere avgifter på autodiesel i 2027",
  },
  {
    category: "Nyhet",
    intro:
      "Fra 1. desember øker CO₂-avgiften på svensk autodiesel med 2,40 svenske kroner per liter før moms. Se hva det kan bety for en fylling.",
    publishedAtIso: "2026-11-30T20:42:58Z",
    slug: "svensk-dieselavgift-desember",
    title: "Svensk dieselavgift øker 1. desember 2026",
  },
  {
    category: "Nyhet",
    intro:
      "Dieselråvaren falt 10 prosent i dollar fra 16. til 23. november. En svakere krone dempet fallet til rundt 83 øre per liter i beregnet råvarekostnad.",
    publishedAtIso: "2026-11-24T16:15:48Z",
    slug: "dieselravaren-falt-ti-prosent-pa-en-uke",
    title: "Dieselråvaren falt 10 prosent på én uke",
  },
  {
    category: "Nyhet",
    intro:
      "Regjeringen foreslår lavere veibruksavgift og høyere CO₂-avgift i 2027. Merket anleggsdiesel får ikke samme lettelse.",
    slug: "dieselavgifter-2027-autodiesel-anleggsdiesel",
    title:
      "Regjeringen vil skjerme autodiesel i 2027 – anleggsdiesel får ikke samme kutt",
    publishedAtIso: "2026-11-15T19:29:45Z",
  },
  {
    category: "Forklart",
    intro:
      "IEA melder om fortsatt knapp tilgang på diesel. Siden starten av oktober har europeisk diesel falt mindre enn råoljen.",
    slug: "dieselmarkedet-i-november-raoljen-faller-mer-enn-diesel",
    title: "Råoljen har falt kraftig – dieselmarkedet er fortsatt stramt",
    publishedAtIso: "2026-11-15T19:29:45Z",
  },
  {
    category: "Nyhet",
    intro:
      "Dieselkuttet utløper 1. september. Finansdepartementet anslår en mulig prisvirkning på 4,26 kr/l for en vanlig dieselblanding.",
    publishedAtIso: "2026-08-21T11:00:00+02:00",
    slug: "dieselavgiftene-oker-1-september",
    title: "Dieselavgiftene øker igjen 1. september – slik slår det ut",
  },
  {
    category: "Nyhet",
    intro:
      "ICE-gasoil steg 45 prosent i juli mens Iran-konflikten blusset opp igjen. Etter at Trump varslet angrepspause, falt råvaren 8,6 prosent 3. august.",
    publishedAtIso: "2026-08-04T01:20:00+02:00",
    slug: "dieselravaren-steg-45-prosent-i-juli",
    title:
      "Dieselråvaren steg 45 prosent i juli – Trump varslet pause i angrep mot Iran",
  },
  {
    category: "Nyhet",
    intro:
      "En foreløpig USA-Iran-avtale om Hormuz sender Brent og dieselråvaren ned. Men råvarefallet er ikke det samme som lavere pumpepris samme kveld.",
    publishedAtIso: "2026-06-15T18:00:00+02:00",
    slug: "iran-avtale-sender-dieselravaren-ned",
    title:
      "Iran-avtale sender dieselråvaren ned – men pumpa faller ikke over natten",
  },
  {
    category: "Nyhet",
    intro:
      "Stortinget behandler utredning av 61–90 dagers beredskapslagring av diesel og flybensin. Norge har 20 dager i dag – det endrer ikke pumpeprisen nå.",
    publishedAtIso: "2026-05-21T15:30:00+02:00",
    slug: "stortinget-vil-utrede-dieselberedskap-61-90-dager",
    title:
      "Stortinget vil utrede opptil 90 dagers dieselberedskap – Norge har 20 i dag",
  },
  {
    category: "Nyhet",
    intro:
      "CO₂-avgiften er kuttet fra 1. mai, men høy råvarepris gjør at mange ikke merker hele lettelsen ved pumpen.",
    publishedAtIso: "2026-05-04T13:25:00+02:00",
    slug: "avgiftskutt-men-diesel-fortsatt-dyr",
    title: "Avgiftskutt er nå i kraft – men diesel er fortsatt dyr",
  },
  {
    category: "Nyhet",
    intro:
      "Hormuz er fortsatt en flaskehals for oljemarkedet. Brent lå rundt 109 dollar mandag, og dieselråvaren er fortsatt dyr.",
    publishedAtIso: "2026-05-04T13:15:00+02:00",
    slug: "hormuz-fortsatt-stengt-diesel-sommeren",
    title:
      "To måneder inn i konflikten: Hormuz fortsatt stengt – diesel forblir dyr",
  },
  {
    category: "Nyhet",
    intro:
      "CO₂-kuttene kommer 1. mai, men Stoltenberg sier fire av dem trolig er ulovlig statsstøtte. I verste fall kan bedrifter måtte betale tilbake.",
    publishedAtIso: "2026-04-25T10:15:00+02:00",
    slug: "dieselkutt-kan-vaere-ulovlig-statsstotte",
    title: "Dieselkutt kommer 1. mai – men kan måtte betales tilbake",
  },
  {
    category: "Nyhet",
    intro:
      "Stoltenberg bekrefter kuttet fra 1. mai. Anleggsdiesel sparer 3,13 kr/l, autodiesel 1,66 kr/l ekstra. Men ESA-avklaringen er ikke ferdig.",
    publishedAtIso: "2026-04-20T14:00:00+02:00",
    slug: "co2-kutt-1-mai-anleggsdiesel-autodiesel-sjoefart",
    title: "CO₂-avgiften på anleggsdiesel og autodiesel kuttes fra 1. mai",
  },
  {
    category: "Forklart",
    intro:
      "Torsdag 9. april holdt råoljeprisen seg rolig – men ICE gasoil-futures steg 12,45 prosent samme dag. Her er grunnen til at de to prisene ikke følger hverandre.",
    publishedAtIso: "2026-04-09T21:15:00+02:00",
    slug: "raolje-stabil-men-gasoil-stiger",
    title: "Råoljeprisen holder seg – gasoilen stiger likevel",
  },
  {
    category: "Nyhet",
    intro:
      "USA og Iran har inngått to ukers våpenhvile. Oljeprisen falt 14 prosent på én natt – men norske dieselpriser forblir høye i måneder fremover.",
    publishedAtIso: "2026-04-08T10:00:00+02:00",
    slug: "vapenhvile-iran-oljeprisen-stuper-men-dieselen-forblir-dyr",
    title:
      "Våpenhvile mellom USA og Iran – oljeprisen stuper, men dieselen forblir dyr",
  },
  {
    category: "Forklart",
    intro:
      "Olje handles i dollar. Når kronen er svak, betaler du mer for diesel – selv om oljeprisen er stabil. Slik fungerer det.",
    publishedAtIso: "2025-06-15T10:00:00+02:00",
    slug: "kronekursen-og-dieselprisen-en-sammenheng-fa-tenker-pa",
    title: "Kronekursen og dieselprisen – en sammenheng få tenker på",
  },
  {
    category: "Nyhet",
    intro:
      "CO₂-avgiften på diesel øker 25 prosent fra nyttår. Samlet betaler du 43 øre mer per liter i faste avgifter fra 1. januar 2024.",
    publishedAtIso: "2023-12-19T17:00:00+01:00",
    slug: "dieselavgiftene-for-2024-co2-avgiften-stiger-videre",
    title: "Dieselavgiftene for 2024: CO₂-avgiften stiger videre",
  },
  {
    category: "Bakgrunn",
    intro:
      "Brent-oljen falt 19 prosent i 2025. Likevel endte norske dieselpriser høyere enn året før. Her er forklaringen.",
    publishedAtIso: "2026-01-10T12:00:00+01:00",
    slug: "oljearet-2025-prisen-falt-men-dieselen-ble-dyrere",
    title: "Oljeåret 2025: prisen falt, men dieselen ble dyrere",
  },
  {
    category: "Nyhet",
    intro:
      "CO₂-avgiften på diesel øker 20 prosent fra nyttår. Samlet betaler du 60 øre mer per liter i faste avgifter fra 1. januar 2025.",
    publishedAtIso: "2024-12-13T17:00:00+01:00",
    slug: "dieselavgiftene-for-2025-nok-et-ar-med-okt-co2-avgift",
    title: "Dieselavgiftene for 2025: nok et år med økt CO₂-avgift",
  },
  {
    category: "Forklart",
    intro:
      "Råolje, raffineringsmargin, distribusjon og avgifter – slik blir prisen du betaler ved pumpa.",
    publishedAtIso: "2025-02-15T10:00:00+01:00",
    slug: "slik-settes-dieselprisen-fra-oljefat-til-pumpe",
    title: "Slik settes dieselprisen: fra oljefat til pumpe",
  },
  {
    category: "Forklart",
    intro:
      "23 land bestemmer hvor mye olje verden får. I 2025 har de åpnet kranene – og det merkes på pumpa.",
    publishedAtIso: "2025-09-15T11:00:00+02:00",
    slug: "hva-er-opec-og-hva-har-de-med-dieselprisen-a-gjore",
    title: "Hva er OPEC+ og hva har de med dieselprisen å gjøre?",
  },
  {
    category: "Nyhet",
    intro:
      "Veibruksavgiften settes midlertidig til null. Det tilsvarer 2,85 kr/l inkl. MVA dersom hele kuttet slår ut i pumpeprisen.",
    publishedAtIso: "2026-03-30T13:00:00+02:00",
    modifiedAtIso: "2026-11-15T12:29:59Z",
    updateNote:
      "Rettet anslått provenytap og presisert beregnet prisvirkning og MVA.",
    slug: "drivstoffavgiftene-kuttes-fra-1-april",
    title: "Drivstoffavgiftene kuttes fra 1. april – dette er det som skjer",
  },
  {
    category: "Nyhet",
    intro:
      "CO₂-avgiften øker, mens veibruksavgiften går ned. For fossil diesel øker summen med 22 øre per liter uten MVA fra nyttår.",
    publishedAtIso: "2025-12-22T18:00:00+01:00",
    modifiedAtIso: "2026-11-15T12:29:59Z",
    updateNote:
      "Rettet veibruksavgiften for 2025, samlet avgiftsøkning og kostnadseksempler. Presisert forutsetningen om fossil diesel.",
    slug: "dieselavgiftene-for-2026-er-vedtatt",
    title: "Dieselavgiftene for 2026 er vedtatt",
  },
  {
    category: "Nyhet",
    intro:
      "Et bredt flertall avviste forslagene om å stanse Norges gjennomføring av ETS2. EU-kvoteprisen på drivstoff ligger fast i planene, med prisvirkning trolig fra 2028.",
    publishedAtIso: "2026-02-03T13:00:00+01:00",
    slug: "stortinget-sa-ja-til-ets2",
    title: "Stortinget lot ETS2 stå – forslagene om å stoppe ble nedstemt",
  },
  {
    category: "Forklart",
    intro:
      "ETS2 er EUs nye kvotehandelssystem som kan legge en ekstra kostnad oppå dieselavgiftene du allerede betaler. Norge hadde allerede godtatt systemet gjennom EØS – debatten handlet om å snu.",
    publishedAtIso: "2026-01-29T14:00:00+01:00",
    slug: "kan-eu-kreve-ny-avgift-pa-diesel-i-norge",
    title: "Kan EU kreve ny avgift på diesel i Norge?",
  },
  {
    category: "Forklart",
    intro:
      "Vedtaket behandler ikke all diesel likt. Autodiesel, anleggsdiesel, fiske og sjøfart får forskjellige endringer, og ikke alt er klart ennå.",
    publishedAtIso: "2026-03-30T11:00:00+02:00",
    slug: "slik-pavirkes-autodiesel-anleggsdiesel-og-sjofart",
    title: "Slik påvirkes prisen for autodiesel, anleggsdiesel og sjøfart",
  },
  {
    category: "Forklart",
    intro:
      "Stortinget vedtok nye CO₂-satser for flere drivstofftyper, men regjeringen sier at ikke alt kan settes i verk med en gang.",
    publishedAtIso: "2026-03-30T09:00:00+02:00",
    slug: "co2-kutt-som-ikke-er-klare-enda",
    title: "Flere CO₂-kutt er vedtatt, men ennå ikke satt i verk",
  },
  {
    category: "Nyhet",
    intro:
      "Angrepet på Iran og stenging av Hormuz-stredet har sendt oljeprisen til 119 dollar fatet. Dieselen har passert 30 kroner literen.",
    publishedAtIso: "2026-03-20T14:00:00+01:00",
    slug: "krig-i-midtosten-sender-dieselprisen-over-30-kroner",
    title: "Krig i Midtøsten sender dieselprisen over 30 kroner",
  },
  {
    category: "Bakgrunn",
    intro:
      "Stortinget vedtok midlertidige drivstoffkutt 26. mars. Her er tidslinjen, vedtakene og oppfølgingen fra Finansdepartementet.",
    publishedAtIso: "2026-03-26",
    modifiedAtIso: "2026-11-15T12:29:59Z",
    updateNote:
      "Rettet tidslinje og kildegrunnlag. Lagt til oppfølgingen fra 30. mars.",
    slug: "fra-forslag-til-vedtak-pa-to-dager",
    title: "Fra forslag til vedtak på to dager",
  },
];

export const NEWS_INDEX: NewsIndexEntry[] = [...entries].toSorted(
  (a, b) =>
    new Date(b.publishedAtIso).getTime() - new Date(a.publishedAtIso).getTime()
);

export const getAllNewsSlugs = function getAllNewsSlugs(): string[] {
  return NEWS_INDEX.map((e) => e.slug);
};

export const getRecentNewsEntries = function getRecentNewsEntries(
  count: number
): NewsIndexEntry[] {
  const n = Math.max(0, Math.floor(count));
  return NEWS_INDEX.slice(0, n);
};
