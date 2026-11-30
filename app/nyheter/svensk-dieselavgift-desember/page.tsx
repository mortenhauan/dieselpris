import type { Metadata } from "next";

import { Header } from "@/components/header";
import { NewsArticleLayout } from "@/components/news-article-layout";
import type { NewsSource } from "@/lib/news-articles";
import { SITE_URL } from "@/lib/site-url";

const TITLE = "Svensk dieselavgift øker 1. desember 2026";
const DESCRIPTION =
  "Sveriges midlertidige CO₂-kutt utløper 30. november. Avgiftsøkningen tilsvarer 3 svenske kroner per liter med moms ved fullt utslag i prisen.";
const SLUG = "svensk-dieselavgift-desember";
const PUBLISHED_AT = "2026-11-30T20:42:58Z";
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
    href: "https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter/skattpabransle.4.15532c7b1442f256bae5e56.html",
    label: "Skatteverket: Skatt på bränsle",
  },
  {
    href: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/betankande/extra-andringsbudget-for-2026-stod-till-ukraina_hd01fiu47/",
    label: "Riksdagen: vedtak 2025/26:FiU47, 17. juni 2026",
  },
  {
    href: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/extra-andringsbudget-for-2026-stod-till-ukraina_hd03275/html/",
    label: "Proposisjon 2025/26:275",
  },
  {
    href: "https://www.skatteverket.se/foretag/moms/momssatser.4.58d555751259e4d66168000409.html",
    label: "Skatteverket: Momssatser och undantag från moms",
  },
  {
    href: "https://www.tn.se/ekonomi/50281/infor-hojda-skatten-hogt-tryck-vid-pump/",
    label:
      "TT / Tidningen Näringslivet: Inför höjda skatten: Högt tryck vid pump, 30. november 2026",
  },
];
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
          Fra 1. desember øker den svenske CO₂-avgiften på umerket autodiesel
          med 2,40 svenske kroner per liter før moms. Med 25 prosent moms
          tilsvarer det 3 kroner per liter dersom hele økningen slår ut i
          prisen. Samtidig har bransjen fått opplysninger om at enkelte
          stasjoner kortvarig har gått tomme for drivstoff.
        </p>
        <p>
          Den midlertidige avgiftslettelsen utløper 30. november 2026. Riksdagen
          vedtok ordningen 17. juni, med lavere CO₂-avgift fra 1. juli til og
          med 30. november. Fra 1. desember går satsen tilbake.{" "}
          <a href="https://www.riksdagen.se/sv/dokument-och-lagar/dokument/betankande/extra-andringsbudget-for-2026-stod-till-ukraina_hd01fiu47/">
            Riksdagens vedtak
          </a>
        </p>
        <p>
          For norske sjåfører og flåteeiere som fyller i Sverige, betyr dette et
          høyere avgiftsnivå å ta med i sammenligningen. Det avgjør ikke alene
          om en bestemt svensk stasjon er billigere enn en norsk.
        </p>
        <h2 className="text-xl font-bold">
          Slik endres avgiften på autodiesel
        </h2>
        <p>
          Skatteverkets satser for umerket diesel i svensk miljøklasse 1 viser
          at energiavgiften er uendret ved månedsskiftet. Hele økningen kommer i
          CO₂-avgiften:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="border-b border-border px-4 py-3 text-left font-semibold"
                >
                  Svenske kroner per liter, før moms
                </th>
                <th
                  scope="col"
                  className="border-b border-border px-4 py-3 text-left font-semibold"
                >
                  1. oktober–30. november 2026
                </th>
                <th
                  scope="col"
                  className="border-b border-border px-4 py-3 text-left font-semibold"
                >
                  1.–31. desember 2026
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th
                  scope="row"
                  className="border-b border-border px-4 py-3 text-left font-medium"
                >
                  Energiavgift
                </th>
                <td className="border-b border-border px-4 py-3">1,150</td>
                <td className="border-b border-border px-4 py-3">1,150</td>
              </tr>
              <tr>
                <th
                  scope="row"
                  className="border-b border-border px-4 py-3 text-left font-medium"
                >
                  CO₂-avgift
                </th>
                <td className="border-b border-border px-4 py-3">0,411</td>
                <td className="border-b border-border px-4 py-3">2,811</td>
              </tr>
              <tr>
                <th
                  scope="row"
                  className="border-b border-border px-4 py-3 text-left font-medium"
                >
                  Sum energi- og CO₂-avgift
                </th>
                <td className="border-b border-border px-4 py-3">1,561</td>
                <td className="border-b border-border px-4 py-3">3,961</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Skatteverket oppgir dieselsatsene per kubikkmeter, altså 1000 liter.
          Tabellen er omregnet til liter. Dette er satser for umerket autodiesel
          i miljøklasse 1. De skal ikke brukes som en generell avgiftstabell for
          merket diesel eller drivstoff til sjøfart.{" "}
          <a href="https://www.skatteverket.se/foretag/skatterochavdrag/punktskatter/energiskatter/skattpabransle.4.15532c7b1442f256bae5e56.html">
            Skatteverket: satser for oktober–november og desember
          </a>
        </p>
        <h2 className="text-xl font-bold">
          1200 svenske kroner for 400 liter – hvis hele økningen slår ut
        </h2>
        <p>
          Momsen gjør at en avgiftsøkning på 2,40 svenske kroner blir{" "}
          <strong>3,00 kroner per liter inkludert moms</strong>: 2,40 × 1,25 =
          3,00. Den svenske regjeringen brukte samme beløp da den beregnet
          virkningen av avgiftslettelsen.{" "}
          <a href="https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/extra-andringsbudget-for-2026-stod-till-ukraina_hd03275/html/">
            Regjeringens beregningsgrunnlag, tabell 5.2
          </a>
        </p>
        <p>
          For en fylling på <strong>400 liter</strong> tilsvarer forskjellen{" "}
          <strong>960 svenske kroner før moms</strong>, eller{" "}
          <strong>1200 svenske kroner inkludert moms</strong>, dersom økningen
          slår fullt ut i prisen. For 60 liter blir det 144 kroner før moms og
          180 kroner inkludert moms. Alle beløpene er i svenske kroner.
        </p>
        <p>
          Dette er regneeksempler på avgiftsendringen. Regjeringens grunnlag
          understreker at det er usikkert hvordan avgiftsendringer slår ut i
          faktiske priser. Derfor er ikke 3 kroner per liter et løfte om hva
          prisskiltet ved hver stasjon vil vise 1. desember.
        </p>
        <h2 className="text-xl font-bold">
          Meldinger om kortvarig tomme stasjoner
        </h2>
        <p>
          Anna Törner, administrerende direktør i bransjeorganisasjonen
          Drivkraft Sverige, sier til nyhetsbyrået TT at etterspørselen har økt
          kraftig før avgiftsøkningen. Organisasjonen har fått opplysninger som
          tyder på at drivstoff har tatt slutt i korte perioder ved noen få
          stasjoner de siste dagene, opplyser hun i TT-saken publisert 30.
          november.
        </p>
        <p>
          Törner sier at bransjen følger lagernivåene og prioriterer påfylling
          der etterspørselen er størst. Opplysningene gjelder drivstoff
          generelt. De dokumenterer ikke at bestemte grensestasjoner mangler
          autodiesel.{" "}
          <a href="https://www.tn.se/article/50281/infor-hojda-skatten-hogt-tryck-vid-pump/">
            TT-saken hos Tidningen Näringslivet
          </a>
        </p>
      </NewsArticleLayout>
    </main>
  </div>
);
export default Page;
