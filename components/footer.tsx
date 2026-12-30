import Link from "next/link";

import { SiteLogoMark } from "@/components/site-logo-mark";

export const Footer = () => (
  <footer className="border-t border-border bg-background py-14 md:py-16">
    <div className="mx-auto max-w-6xl px-6">
      <div className="grid gap-10 md:grid-cols-4 md:gap-12">
        <div className="md:col-span-2">
          <div className="mb-4 flex items-center gap-2.5">
            <SiteLogoMark className="h-8 w-8 shrink-0" decorative />
            <span className="text-base font-semibold tracking-tight text-foreground">
              dieselpris<span className="text-muted-foreground">.no</span>
            </span>
          </div>
          <div className="max-w-md space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Uavhengig og annonsefri oversikt for bilister og flåteeiere. Ikke
              tilknyttet drivstoffkjeder.
            </p>
            <p>
              Les også{" "}
              <Link
                href="/nyheter"
                className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                nyheter og forklaringer
              </Link>{" "}
              om vedtak, avgifter og råvaremarkedet.
            </p>
            <p className="text-xs leading-relaxed">
              Tall og forklaringer er veiledende og kan inneholde forenklinger.
              Ikke prisgaranti eller finansrådgivning — sjekk alltid kildene ved
              viktige beslutninger.
            </p>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-foreground">Kilder</h3>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <a
                href="https://www.ice.com"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                ICE Futures Europe
              </a>
            </li>
            <li>
              <a
                href="https://www.regjeringen.no/no/tema/okonomi-og-budsjett/skatter-og-avgifter/skatte-og-avgiftssatser/avgiftssatser-2027/id3173439/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                Regjeringen (avgiftssatser)
              </a>
            </li>
            <li>
              <a
                href="https://www.skatteetaten.no/bedrift-og-organisasjon/avgifter/saravgifter/om/mineralske-produkter/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                Skatteetaten (særavgifter)
              </a>
            </li>
            <li>
              <a
                href="https://www.norges-bank.no/tema/Statistikk/Valutakurser/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                Norges Bank (valutakurser)
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Om prisene
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Råvareprisen bygger på europeiske terminkontrakter for dieselråvare
            (ICE gasoil). Prisen på din lokale stasjon vil avvike.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
        <p>&copy; Dieselpris.no · Annonsefri</p>
        <Link
          className="underline underline-offset-4 hover:text-foreground"
          href="/nyheter"
        >
          Nyheter
        </Link>
      </div>
    </div>
  </footer>
);
