import type { Metadata } from "next";

import { Header } from "@/components/header";
import { NewsArticleLayout } from "@/components/news-article-layout";
import type { NewsSource } from "@/lib/news-articles";
import { SITE_URL } from "@/lib/site-url";

const TITLE = "Fiskeflåten får CO₂-fritak fra 1. januar";
const DESCRIPTION =
  "Mineralske produkter til fiske og fangst får CO₂-fritak fra 1. januar 2027. Samtidig varsles dokumentasjonskrav for kompensasjonen for 2026.";
const SLUG = "fiskeflaten-co2-kompensasjon-dokumentasjon-2027";
const PUBLISHED_AT = "2026-12-30T09:39:45Z";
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
    href: "https://www.stortinget.no/no/Saker-og-publikasjoner/Vedtak/Beslutninger/Lovvedtak/2026-2027/vedtak-202627-029/",
    label:
      "Stortinget: Lovvedtak 29 (2026–2027), vedtatt 14. desember 2026, ny § 12-10 og ikrafttredelse 1. januar 2027",
  },
  {
    href: "https://www.regjeringen.no/no/aktuelt/endringer-i-lover-og-regler-fra-1.-januar-2027-fra-finansdepartementet/id3197601/",
    label:
      "Finansdepartementet: Endringer i lover og regler fra 1. januar 2027, avsnittet om fritak for fiskeflåten",
  },
  {
    href: "https://www.regjeringen.no/no/aktuelt/fjerner-gruppene-i-co2-kompensasjonsordningen-for-fiskeflaten/id3198491/",
    label:
      "Nærings- og fiskeridepartementet, 22. desember 2026: Fjerner gruppene i CO₂-kompensasjonsordningen for fiskeflåten",
  },
  {
    href: "https://www.regjeringen.no/no/dokumenter/prop.-1-s-20262027/id3175167/?ch=2",
    label:
      "Prop. 1 S (2026–2027), Nærings- og fiskeridepartementet: Kompensasjonen for 2026, periodene med nullsats og kapittel 919 post 73",
  },
  {
    href: "https://www.regjeringen.no/no/dokumenter/horing-om-forslag-om-endringer-i-co2-kompensasjonsordningen-for-fiskeflaten/id3180079/",
    label:
      "Nærings- og fiskeridepartementet: Høring om endringer i CO₂-kompensasjonsordningen, 21. oktober 2026",
  },
  {
    href: "https://www.regjeringen.no/contentassets/7524af9f09374010ab8ac8079559347e/horing-om-forslag-om-endringer-i-co2-kompensasjonsordningen-for-fiskeflaten-horingsnotat.pdf",
    label:
      "Nærings- og fiskeridepartementet: Høringsnotat med forslag til beregning og dokumentasjonskrav",
  },
  {
    href: "https://www.garantikassen.no/tjenester/kompensasjonsordningen-for-co2-avgift",
    label:
      "Garantikassen for fiskere: Kompensasjonsordningen, veiledning for driftsåret 2025",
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
          Fra 1. januar 2027 blir mineralske produkter til fiske og fangst
          fritatt for CO₂-avgift. Fartøyeiere må samtidig forberede søknaden om
          kompensasjon for fisket i 2026: Regjeringen varsler at alle søkere
          skal dokumentere drivstoffkjøpene.
        </p>
        <p>
          Stortinget vedtok avgiftsfritaket 14. desember. Det står i en ny
          bestemmelse i særavgiftsloven, § 12-10, som trer i kraft ved
          årsskiftet. Finansdepartementet bekrefter også fritaket i sin oversikt
          over regelendringene fra 1. januar.
        </p>
        <p>
          For fiskere er det dermed to forskjellige år å holde orden på.
          Fritaket gjelder fra nyttår. Pengene som skal utbetales gjennom
          kompensasjonsordningen i 2027, gjelder avgift betalt i 2026.
        </p>
        <h2 className="text-xl font-bold">
          475 millioner kroner gjelder fisket i 2026
        </h2>
        <p>
          Det er bevilget 475 millioner kroner til kompensasjon for fisket i
          2026, opplyser Nærings- og fiskeridepartementet. Kompensasjonen
          utbetales etterskuddsvis i 2027 og forvaltes av Garantikassen for
          fiskere.
        </p>
        <p>
          Rammen er 165,4 millioner kroner lavere enn de 640,4 millionene som
          gjaldt driftsåret 2025. Regnet mot den forrige rammen er nedgangen om
          lag 25,8 prosent. Dette er endringen for ordningen samlet, ikke et
          anslag på hva det enkelte fartøy vil få.
        </p>
        <p>
          Regjeringen begrunnet den lavere rammen med periodene uten CO₂-avgift
          i 2026, samtidig som avgiften ellers økte det året. Fiske i fjerne
          farvann og fiske i både nære og fjerne farvann på samme tur hadde
          nullsats fra 1. april til 1. september. For fiske i nære farvann
          gjaldt nullsatsen fra 1. mai til 1. september.
        </p>
        <h2 className="text-xl font-bold">
          Alle søkere skal dokumentere kjøp, varsler departementet
        </h2>
        <p>
          I meldingen 22. desember varsler departementet at alle fiskefartøy som
          søker om kompensasjon i 2027, må levere dokumentasjon på
          drivstoffkjøp. Endringen gjelder søknader om kompensasjon for fisket i
          2026.
        </p>
        <p>
          Det er en utvidelse fra forrige søknadsrunde. Garantikassens
          informasjon for driftsåret 2025 sier at de som bare hadde fylt
          drivstoff med full avgift, slapp å sende inn dokumentasjon. Søkere som
          hadde kjøpt drivstoff med redusert avgift eller uten avgift, måtte
          dokumentere alle kjøp.
        </p>
        <p>
          Høringsforslaget fra oktober omfattet dokumentasjon av drivstoffkjøp
          både i Norge og i utlandet. For fartøyeiere er det derfor fornuftig å
          samle fakturaer og andre bilag for kjøpene i 2026, også for periodene
          og kjøpene uten full avgift. Nøyaktige krav til innsending må følges i
          søknadsinformasjonen for den nye runden.
        </p>
        <h2 className="text-xl font-bold">
          Vil fjerne den faste fordelingen mellom flåtegruppene
        </h2>
        <p>
          Departementet varsler også at den faste fordelingen mellom
          havfiskeflåten, kystfiskeflåten og kystrekeflåten skal fjernes.
        </p>
        <p>
          Begrunnelsen er endrede bunkringsmønstre, kvoter og deltakelse i
          fiskeriene. Ifølge departementet fikk hav- og kystrekeflåtene samlet
          mer i kompensasjon enn de betalte i CO₂-avgift for 2025.
        </p>
        <p>
          I høringen foreslo departementet å fordele den samme rammen på tvers
          av flåtegruppene, basert på hvert fartøys andel av fangstverdien blant
          søkerne som oppfyller vilkårene. Forslaget justerer grunnlaget for
          drivstoff som er kjøpt uten CO₂-avgift eller med redusert sats.
        </p>
        <p>
          Det betyr at dokumentert drivstoffkjøp ikke i seg selv er et løfte om
          å få tilbake et bestemt beløp per liter. Den foreslåtte ordningen
          fordeler en samlet bevilgning med utgangspunkt i fangstverdien.
        </p>
        <h2 className="text-xl font-bold">
          Søknadsveiledningen gjelder fortsatt 2025
        </h2>
        <p>
          Garantikassens åpne side om kompensasjonsordningen omtaler fortsatt
          driftsåret 2025. Søknadsfristen 31. mars 2026 som står der, gjelder
          den forrige runden.
        </p>
        <p>
          Fartøyeiere som skal søke for 2026, må følge med på Garantikassens
          informasjon om den nye søknadsrunden. Avgiftsfritaket fra 1. januar og
          søknaden om kompensasjon for året før er to forskjellige ordninger.
        </p>
      </NewsArticleLayout>
    </main>
  </div>
);
export default Page;
