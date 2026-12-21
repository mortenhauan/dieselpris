import type { Metadata } from "next";

import { Header } from "@/components/header";
import { NewsArticleLayout } from "@/components/news-article-layout";
import type { NewsSource } from "@/lib/news-articles";
import { SITE_URL } from "@/lib/site-url";

const TITLE = "Stortinget har vedtatt lavere avgifter på autodiesel i 2027";
const DESCRIPTION =
  "Veibruksavgiften på autodiesel kuttes fra nyttår. For rent fossil diesel blir de to særavgiftene samlet 73 øre lavere per liter før MVA.";
const SLUG = "dieselavgifter-2027-vedtatt";
const PUBLISHED_AT = "2026-12-21T18:36:22Z";
const CANONICAL = `${SITE_URL}/nyheter/${SLUG}`;

export const metadata: Metadata = {
  alternates: { canonical: CANONICAL },
  description: DESCRIPTION,
  openGraph: {
    description: DESCRIPTION,
    locale: "nb_NO",
    siteName: "dieselpris.no",
    title: TITLE,
    type: "article",
    url: CANONICAL,
    publishedTime: PUBLISHED_AT,
  },
  title: TITLE,
  twitter: {
    card: "summary_large_image",
    description: DESCRIPTION,
    title: TITLE,
  },
};

const SOURCES: NewsSource[] = [
  {
    href: "https://www.stortinget.no/no/Saker-og-publikasjoner/Vedtak/Vedtak/Sak/?p=200450",
    label:
      "Stortinget: Endelige vedtak i skatte- og avgiftssaken – vedtak 326 og 331",
  },
  {
    href: "https://www.stortinget.no/no/saker-og-publikasjoner/publikasjoner/referater/stortinget/2026-2027/refs-202627-12-14/?m=23",
    label:
      "Stortinget: Voteringsreferat 14. desember 2026 – skatter og avgifter 2027",
  },
  {
    href: "https://www.regjeringen.no/no/tema/okonomi-og-budsjett/skatter-og-avgifter/skatte-og-avgiftssatser/avgiftssatser-2027/id3173439/",
    label: "Finansdepartementet: Avgiftssatser 2027 – sammenligning med 2026",
  },
  {
    href: "https://www.regjeringen.no/no/dokumenter/prop.-1-ls-20262027/id3176120/?ch=1",
    label:
      "Finansdepartementet: Prop. 1 LS (2026–2027), tabell 1.6 – oktoberforslaget og MVA",
  },
  {
    href: "https://www.regjeringen.no/no/dokumenter/prop.-1-ls-20262027/id3176120/?ch=2",
    label:
      "Finansdepartementet: Prop. 1 LS (2026–2027), boks 10.6–10.7 og punkt 10.8.1–10.8.2 – prisdannelse, merket olje og drivstoffblandinger",
  },
  {
    href: "https://www.regjeringen.no/no/aktuelt/endringar-i-lover-og-regler-fra-1.-januar-2027-fra-klima-og-miljodepartementet/id3197811/",
    label:
      "Klima- og miljødepartementet: Vedtatte forskrifter og endringer fra 1. januar 2027",
  },
  {
    href: "https://stortinget.no/no/saker-og-publikasjoner/publikasjoner/referater/stortinget/2026-2027/refs-202627-12-09/?m=1",
    label:
      "Stortinget: Statsministerens svar om anleggsdiesel 9. desember, kl. 10.59 og 11.01",
  },
  {
    href: "https://www.stortinget.no/no/Saker-og-publikasjoner/Sporsmal/Skriftlige-sporsmal-og-svar/Skriftlig-sporsmal/?qnid=125533",
    label:
      "Stortinget: Svar 15. juni 2026 om hvordan årlige omsetningskrav virker",
  },
];

const TAX_ROWS = [
  ["Veibruksavgift", "2,28", "0,84"],
  ["CO₂-avgift, generell sats", "4,42", "5,13"],
  ["Sum av de to særavgiftene", "6,70", "5,97"],
] as const;

const Page = () => (
  <div className="min-h-screen bg-background">
    <Header activeNav="news" variant="content" />
    <main>
      <NewsArticleLayout
        canonicalUrl={CANONICAL}
        category="Nyhet"
        description={DESCRIPTION}
        publishedAtIso={PUBLISHED_AT}
        sources={SOURCES}
        title={TITLE}
      >
        <p className="text-lg font-medium">
          Fra 1. januar kuttes veibruksavgiften på autodiesel, mens CO₂-avgiften
          øker. For rent fossil autodiesel blir summen 73 øre lavere per liter
          uten MVA enn de ordinære 2026-satsene. For 400 liter tilsvarer det 365
          kroner inkludert MVA i lavere beregnet avgiftsbelastning.
        </p>
        <p>
          Stortinget vedtok satsene 14. desember. Veibruksavgiften blir 0,84
          kroner per liter for både fossil diesel og biodiesel i 2027. Den
          generelle CO₂-avgiften på mineralolje blir 5,13 kroner per liter.
          Endringene gjelder fra 1. januar 2027.
        </p>
        <p>
          Dermed er avgiftssatsene avklart. Budsjettforliket var tidligere et
          forslag fra flertallet; nå står satsene i Stortingets vedtak 326 og
          331.
        </p>
        <h2 className="text-xl font-bold">
          Slik endres avgiftene på fossil autodiesel
        </h2>
        <p>
          Kuttet i veibruksavgiften er større enn økningen i CO₂-avgiften.
          Regnestykket for <strong>rent fossil autodiesel</strong> blir slik:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th
                  className="border-b border-border px-3 py-3 text-left font-semibold"
                  scope="col"
                >
                  Kroner per liter, uten MVA
                </th>
                <th
                  className="border-b border-border px-3 py-3 text-left font-semibold"
                  scope="col"
                >
                  Ordinære 2026-satser
                </th>
                <th
                  className="border-b border-border px-3 py-3 text-left font-semibold"
                  scope="col"
                >
                  Vedtatt for 2027
                </th>
              </tr>
            </thead>
            <tbody>
              {TAX_ROWS.map(([label, previous, adopted]) => (
                <tr key={label}>
                  <th
                    className="border-b border-border px-3 py-3 text-left font-medium"
                    scope="row"
                  >
                    {label}
                  </th>
                  <td className="border-b border-border px-3 py-3">
                    {previous}
                  </td>
                  <td className="border-b border-border px-3 py-3">
                    {adopted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          2026-kolonnen viser ordinære satser, ikke et gjennomsnitt for året med
          de midlertidige avgiftslettelsene.
        </p>
        <p>
          Regjeringens opprinnelige oktoberforslag hadde en veibruksavgift på
          1,84 kroner per liter og samme CO₂-sats på 5,13 kroner. Stortingets
          vedtak gir dermed én krone lavere særavgifter per liter enn det
          opprinnelige forslaget, uten MVA.
        </p>
        <h2 className="text-xl font-bold">Hva betyr det for en fylling?</h2>
        <p>
          Sammenlignet med ordinære 2026-satser faller summen fra 6,70 til 5,97
          kroner per liter. Det er <strong>0,73 kroner uten MVA</strong>, eller{" "}
          <strong>
            0,9125 kroner inkludert 25 prosent MVA på avgiftsforskjellen
          </strong>
          .
        </p>
        <p>
          For 400 liter rent fossil autodiesel gir det 292 kroner uten MVA eller{" "}
          <strong>365 kroner inkludert MVA</strong> i lavere beregnet
          avgiftsbelastning.
        </p>
        <p>
          Mot regjeringens oktoberforslag er forskjellen 400 kroner uten MVA
          eller 500 kroner inkludert MVA for de samme 400 literne. Når
          avgiftskuttet omtales som 1,25 kroner per liter inkludert MVA, er det
          altså sammenlignet med oktoberforslaget.
        </p>
        <p>
          Beregningene holder drivstoff og øvrige kostnader uendret. De er ingen
          garanti for et tilsvarende fall på prisskiltet. Innkjøpsprisen på
          diesel, dollarkursen, transport og konkurransen mellom stasjonene
          påvirker også hva du betaler.
        </p>
        <h2 className="text-xl font-bold">
          Biodiesel gir et annet regnestykke
        </h2>
        <p>
          Autodiesel selges normalt som en blanding av fossilt drivstoff og
          biodrivstoff. Begge får en veibruksavgift på 0,84 kroner per liter,
          men CO₂-avgiften på mineralolje gjelder den fossile delen.
        </p>
        <p>
          Summen på 5,97 kroner og 400-literseksemplet gjelder derfor rent
          fossilt drivstoff. Avgiftsbelastningen for en dieselblanding avhenger
          av hvor mye som er fossilt og hvor mye som er biodrivstoff.
        </p>
        <h2 className="text-xl font-bold">
          Anleggsdiesel: høyere CO₂-avgift, lavere biodrivstoffkrav
        </h2>
        <p>
          Merket anleggsdiesel har ikke veibruksavgift og får derfor ikke dette
          avgiftskuttet. For den fossile delen som omfattes av generell
          CO₂-sats, øker avgiften med 71 øre per liter uten MVA, fra 4,42 til
          5,13 kroner.
        </p>
        <p>
          Samtidig reduseres biodrivstoffkravet for kategorien «andre formål»,
          som omfatter anleggsdiesel, til 5 prosent i 2027. Klima- og
          miljødepartementet har vedtatt forskriften som gjelder fra 1. januar.
          Kravet gjelder drivstoffleverandørenes samlede omsetning gjennom året,
          ikke en fast blanding i hver liter du kjøper.
        </p>
        <p>
          Lavere biodrivstoffkrav skal bidra til å dempe kostnadene.
          Statsminister Jonas Gahr Støre sa i Stortinget 9. desember at
          endringen vil bidra til lavere pris på anleggsdiesel. Det er et annet
          virkemiddel enn å kutte CO₂-satsen, og gir ingen garanti for at
          økningen blir nøyaktig oppveid for hver kunde.
        </p>
      </NewsArticleLayout>
    </main>
  </div>
);
export default Page;
