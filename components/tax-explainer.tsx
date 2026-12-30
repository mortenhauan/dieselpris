import {
  Leaf,
  Minus,
  Receipt,
  TrendingDown,
  TrendingUp,
  Truck,
} from "lucide-react";
import Link from "next/link";

import { formatNbShortDate } from "@/lib/format-nb";
import {
  getPumpPriceRates,
  pumpPriceComponents,
  ROAD_DIESEL_2027_RATES,
} from "@/lib/pump-price-model";
import type { RegionId } from "@/lib/regional-price-model";

const fmtKr = (n: number): string =>
  n.toLocaleString("nb-NO", {
    maximumFractionDigits: 2,
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
  });

interface TaxExplainerProps {
  dutyReferenceDate: string;
  rawPrice: number | null;
  regionId: RegionId;
}

type TrendDirection = "down" | "flat" | "up";

export const TaxExplainer = ({
  dutyReferenceDate,
  rawPrice,
  regionId,
}: TaxExplainerProps) => {
  const rates = getPumpPriceRates(dutyReferenceDate);
  const formattedDutyDate = formatNbShortDate(dutyReferenceDate);
  const components =
    rawPrice === null
      ? null
      : pumpPriceComponents(rawPrice, regionId, dutyReferenceDate);
  const taxPercent =
    components && components.total > 0
      ? ((components.veibruks + components.co2 + components.mva) /
          components.total) *
        100
      : null;

  const current2026JanToMar =
    dutyReferenceDate >= "2026-01-01" && dutyReferenceDate < "2026-04-01";
  const current2026April =
    dutyReferenceDate >= "2026-04-01" && dutyReferenceDate < "2026-05-01";
  const current2026MayToAugust =
    dutyReferenceDate >= "2026-05-01" && dutyReferenceDate < "2026-09-01";
  const current2026SepToDec =
    dutyReferenceDate >= "2026-09-01" &&
    dutyReferenceDate < ROAD_DIESEL_2027_RATES.effectiveFrom;
  const current2025 =
    dutyReferenceDate >= "2025-01-01" && dutyReferenceDate < "2026-01-01";
  const current2027 = dutyReferenceDate >= ROAD_DIESEL_2027_RATES.effectiveFrom;
  const current2026Ordinary = current2026JanToMar || current2026SepToDec;

  const veibruksTrend: { text: string; dir: TrendDirection } = (() => {
    if (current2027) {
      return { dir: "down", text: "Ned fra 2,28 kr/l (ordinær 2026)" };
    }
    if (rates.veibruks === 0) {
      return { dir: "down", text: "0 kr/l i perioden 1. april–31. aug. 2026" };
    }
    if (current2026Ordinary) {
      return { dir: "down", text: "Ned fra 2,69 kr/l i 2025" };
    }
    if (current2025) {
      return { dir: "down", text: "Ned fra 2,71 kr/l i 2024" };
    }
    return { dir: "flat", text: "" };
  })();

  const co2Trend: { text: string; dir: TrendDirection } = (() => {
    if (current2027) {
      return { dir: "up", text: "Opp fra 4,42 kr/l (ordinær 2026)" };
    }
    if (rates.co2 === 3.09) {
      return { dir: "down", text: "Midlertidig redusert 1. mai–31. aug. 2026" };
    }
    if (current2026Ordinary || current2026April) {
      return { dir: "up", text: "Opp fra 3,79 kr/l i 2025" };
    }
    if (current2025) {
      return { dir: "up", text: "Opp fra 3,17 kr/l i 2024" };
    }
    return { dir: "flat", text: "Vedtatt av Stortinget" };
  })();

  const taxItems = [
    {
      description:
        "Dekker samfunnets kostnader ved veibruk — slitasje, ulykker og kø.",
      icon: Truck,
      rate: fmtKr(rates.veibruks),
      title: "Veibruksavgift",
      trend: veibruksTrend,
      unit: "kr/l",
    },
    {
      description:
        "Miljøavgift på utslipp fra forbrenning av fossil diesel. Fastsettes av Stortinget.",
      icon: Leaf,
      rate: fmtKr(rates.co2),
      title: "CO₂-avgift",
      trend: co2Trend,
      unit: "kr/l",
    },
    {
      description:
        "Beregnes av summen av råvarepris, distribusjon, veibruksavgift og CO₂-avgift.",
      icon: Receipt,
      rate: "25",
      title: "Merverdiavgift (MVA)",
      trend: { dir: "flat" as TrendDirection, text: "Uendret sats" },
      unit: "%",
    },
  ];

  // Chronological order (newest first)
  const historicalRows = [
    {
      co2: fmtKr(ROAD_DIESEL_2027_RATES.co2),
      current: current2027,
      total: fmtKr(
        ROAD_DIESEL_2027_RATES.veibruks + ROAD_DIESEL_2027_RATES.co2
      ),
      vei: fmtKr(ROAD_DIESEL_2027_RATES.veibruks),
      year: "2027 (fra 1. jan.)",
    },
    {
      co2: "4,42",
      current: current2026SepToDec,
      total: "6,70",
      vei: "2,28",
      year: "2026, sep.–des.",
    },
    {
      co2: "3,09",
      current: current2026MayToAugust,
      total: "3,09",
      vei: "0",
      year: "2026, mai–aug. (midlertidig kutt)",
    },
    {
      co2: "4,42",
      current: current2026April,
      total: "4,42",
      vei: "0",
      year: "2026, april (midlertidig kutt)",
    },
    {
      co2: "4,42",
      current: current2026JanToMar,
      total: "6,70",
      vei: "2,28",
      year: "2026, jan.–mars",
    },
    {
      co2: "3,79",
      current: current2025,
      total: "6,48",
      vei: "2,69",
      year: "2025",
    },
    {
      co2: "3,17",
      current: false,
      total: "5,88",
      vei: "2,71",
      year: "2024",
    },
  ];

  return (
    <section className="border-t border-border bg-secondary/45 py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="mb-2.5 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Norske dieselavgifter
          </h2>
          <p className="text-muted-foreground">
            {taxPercent === null ? (
              <>
                Avgiftsandelen varierer med råvareprisen og kan ikke beregnes
                akkurat nå. Gjeldende avgiftssatser ser du nedenfor.
              </>
            ) : (
              <>
                I beregningen utgjør avgifter ca. {taxPercent.toFixed(0)}&nbsp;%
                av pumpeprisen, inkludert veibruksavgift, CO₂-avgift og MVA.
              </>
            )}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Gjeldende satser per {formattedDutyDate} for ren fossil autodiesel.{" "}
            <Link
              href="#bruksomrader"
              className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
            >
              Se også anleggsdiesel og fiske
            </Link>
            .
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-border bg-card p-6">
          <p className="text-sm font-semibold text-foreground">
            {current2027
              ? "Avgiftssatsene for 2027 gjelder nå"
              : "Vedtatte avgiftssatser fra 1. januar 2027"}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {current2027 ? (
              <>
                Fra 1. januar 2027 er veibruksavgiften på autodiesel 0,84 kr/l
                og den generelle CO₂-avgiften på mineralolje 5,13 kr/l — samlet
                5,97 kr/l før MVA (73 øre lavere enn ordinære 2026-satser).
              </>
            ) : (
              <>
                Til og med 31. desember 2026 er satsene 2,28 kr/l i
                veibruksavgift og 4,42 kr/l i CO₂-avgift. Fra 1. januar 2027
                kuttes veibruksavgiften til 0,84 kr/l, mens CO₂-avgiften øker
                til 5,13 kr/l — samlet 73 øre lavere per liter før MVA (ca. 91
                øre inkl. MVA).
              </>
            )}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Kilder:{" "}
            <a
              className="text-foreground underline underline-offset-2 hover:text-primary"
              href="https://www.stortinget.no/no/Saker-og-publikasjoner/Vedtak/Vedtak/Sak/?p=200450"
              rel="noopener noreferrer"
              target="_blank"
            >
              Stortinget (vedtak 326 og 331)
            </a>
            {", "}
            <a
              className="text-foreground underline underline-offset-2 hover:text-primary"
              href="https://www.regjeringen.no/no/tema/okonomi-og-budsjett/skatter-og-avgifter/skatte-og-avgiftssatser/avgiftssatser-2027/id3173439/"
              rel="noopener noreferrer"
              target="_blank"
            >
              Regjeringen (avgiftssatser 2027)
            </a>
            {" og "}
            <a
              className="text-foreground underline underline-offset-2 hover:text-primary"
              href="https://www.skatteetaten.no/bedrift-og-organisasjon/avgifter/saravgifter/om/mineralske-produkter/"
              rel="noopener noreferrer"
              target="_blank"
            >
              Skatteetaten
            </a>
            .
          </p>
        </div>

        <div className="mb-10 grid gap-4 md:grid-cols-3">
          {taxItems.map((item) => {
            let TrendIcon = Minus;
            let trendTone = "text-muted-foreground";
            if (item.trend.dir === "down") {
              TrendIcon = TrendingDown;
              trendTone = "text-emerald-700";
            } else if (item.trend.dir === "up") {
              TrendIcon = TrendingUp;
              trendTone = "text-brand-accent-text";
            }

            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6"
              >
                <div>
                  <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <item.icon className="size-5" aria-hidden />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <div className="mb-3 flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tabular-nums text-foreground">
                      {item.rate}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      {item.unit}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                {item.trend.text ? (
                  <div
                    className={`mt-4 flex items-center gap-1.5 text-sm font-medium ${trendTone}`}
                  >
                    <TrendIcon className="size-4 shrink-0" aria-hidden />
                    <span>{item.trend.text}</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="border-b border-border p-6 md:p-7">
            <h3 className="font-semibold text-foreground">
              Utvikling i faste avgifter
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Faste særavgifter for fossil autodiesel per liter (ekskl. MVA),
              inkludert de midlertidige kuttene i 2026.{" "}
              <Link
                className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
                href="/nyheter/dieselavgifter-2027-vedtatt"
              >
                Les om 2027-vedtaket
              </Link>
              .
            </p>
          </div>
          <div className="overflow-x-visible md:overflow-x-auto">
            <table className="w-full">
              <thead className="hidden md:table-header-group">
                <tr className="bg-secondary/50">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Periode
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Veibruksavgift
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    CO₂-avgift
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Sum avgifter
                  </th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {historicalRows.map((row) => (
                  <tr
                    key={row.year}
                    className={`block border-t border-border p-4 first:border-t-0 md:table-row md:p-0 ${row.current ? "bg-primary text-primary-foreground" : ""}`}
                  >
                    <td
                      className={`block pb-2.5 font-semibold md:table-cell md:px-6 md:py-4 ${row.current ? "" : "text-foreground"}`}
                    >
                      <span
                        className={`block text-xs uppercase tracking-wide md:hidden ${row.current ? "text-primary-foreground/75" : "text-muted-foreground"}`}
                      >
                        Periode
                      </span>
                      {row.year}
                      {row.current ? (
                        <span className="ml-2 inline-block rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[11px] font-medium">
                          Gjeldende
                        </span>
                      ) : null}
                    </td>
                    <td
                      className={`flex items-center justify-between gap-4 py-1.5 tabular-nums md:table-cell md:px-6 md:py-4 md:text-right ${row.current ? "" : "text-muted-foreground"}`}
                    >
                      <span
                        className={`text-xs uppercase tracking-wide md:hidden ${row.current ? "text-primary-foreground/75" : "text-muted-foreground"}`}
                      >
                        Veibruksavgift
                      </span>
                      <span>{row.vei} kr/l</span>
                    </td>
                    <td
                      className={`flex items-center justify-between gap-4 py-1.5 tabular-nums md:table-cell md:px-6 md:py-4 md:text-right ${row.current ? "" : "text-muted-foreground"}`}
                    >
                      <span
                        className={`text-xs uppercase tracking-wide md:hidden ${row.current ? "text-primary-foreground/75" : "text-muted-foreground"}`}
                      >
                        CO₂-avgift
                      </span>
                      <span>{row.co2} kr/l</span>
                    </td>
                    <td className="flex items-center justify-between gap-4 py-1.5 font-bold tabular-nums md:table-cell md:px-6 md:py-4 md:text-right">
                      <span
                        className={`text-xs uppercase tracking-wide md:hidden ${row.current ? "text-primary-foreground/75" : "text-muted-foreground"}`}
                      >
                        Sum avgifter
                      </span>
                      <span>{row.total} kr/l</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-2 border-t border-border p-6 text-xs leading-relaxed text-muted-foreground">
            <p>
              Satsene gjelder ren fossil diesel. Faktisk innblanding av
              biodrivstoff kan gi en annen avgift per liter dieselblanding.
            </p>
            <p>
              Svovelavgift gjelder mineralolje med over 0,05 vektprosent svovel
              — vanlig lavsvovel veidiesel omfattes normalt ikke. Se fullstendig
              regelverk hos{" "}
              <a
                href="https://www.regjeringen.no/no/tema/okonomi-og-budsjett/skatter-og-avgifter/skatte-og-avgiftssatser/avgiftssatser-2027/id3173439/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-2 hover:text-primary"
              >
                Regjeringen
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
