import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatNewsDate, getRecentNewsEntries } from "@/lib/news-articles";

const TEASER_COUNT = 3;

export const HomeNewsHighlight = () => {
  const items = getRecentNewsEntries(TEASER_COUNT);
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="home-news-heading"
      className="border-t border-border bg-secondary/45 py-12 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              className="text-xl font-bold tracking-tight text-foreground md:text-2xl"
              id="home-news-heading"
            >
              Siste nytt om dieselprisen
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Kildebelagte saker og forklaringer om avgifter, råvaremarked og
              vedtak.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 transition-colors hover:underline"
            href="/nyheter"
          >
            Alle nyheter
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {items.map((entry) => (
            <li key={entry.slug}>
              <Link
                className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between sm:gap-6 md:px-6"
                href={`/nyheter/${entry.slug}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{entry.category}</Badge>
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={entry.publishedAtIso}
                    >
                      {formatNewsDate(entry.publishedAtIso)}
                    </time>
                  </div>
                  <p className="font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                    {entry.title}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground transition-colors group-hover:text-primary">
                  Les mer
                  <ArrowRight
                    aria-hidden
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
