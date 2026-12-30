import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { Badge } from "@/components/ui/badge";
import type { NewsSource } from "@/lib/news-articles";
import { formatNewsDate, NEWS_INDEX } from "@/lib/news-articles";
import { articleJsonLd } from "@/lib/site-structured-data";

interface NewsArticleLayoutProps {
  canonicalUrl: string;
  category: string;
  children: React.ReactNode;
  description?: string;
  publishedAtIso: string;
  sources: NewsSource[];
  title: string;
}

export const NewsArticleLayout = ({
  canonicalUrl,
  category,
  children,
  description,
  publishedAtIso,
  sources,
  title,
}: NewsArticleLayoutProps) => {
  const slug = canonicalUrl.split("/").at(-1);
  const indexEntry = NEWS_INDEX.find((entry) => entry.slug === slug);
  return (
    <article className="bg-background py-10 md:py-16">
      <JsonLd
        data={articleJsonLd({
          canonicalUrl,
          datePublished: publishedAtIso,
          dateModified: indexEntry?.modifiedAtIso,
          description,
          headline: title,
        })}
      />
      <div className="mx-auto max-w-3xl px-6">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          href="/nyheter"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Alle nyheter
        </Link>

        <header className="mt-6 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="secondary">{category}</Badge>
            <time
              className="text-sm text-muted-foreground"
              dateTime={publishedAtIso}
            >
              Publisert {formatNewsDate(publishedAtIso)}
            </time>
          </div>
          {indexEntry?.modifiedAtIso ? (
            <p className="mt-2.5 text-sm text-muted-foreground">
              <strong className="font-medium text-foreground">
                Oppdatert{" "}
                <time dateTime={indexEntry.modifiedAtIso}>
                  {formatNewsDate(indexEntry.modifiedAtIso)}
                </time>
                :
              </strong>{" "}
              {indexEntry.updateNote}
            </p>
          ) : null}
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Situasjonen er beskrevet per publiseringsdatoen. Priser og satser
            kan ha endret seg —{" "}
            <Link
              href="/#avgifter"
              className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
            >
              se gjeldende avgifter og veiledende priser
            </Link>
            .
          </p>
        </header>

        <div className="prose-diesel mt-8 space-y-5 text-base leading-relaxed text-foreground">
          {children}
        </div>

        <footer className="mt-12 space-y-8 border-t border-border pt-8">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Kilder
            </h2>
            <ul className="mt-3.5 space-y-2.5">
              {sources.map((source) => (
                <li key={source.href}>
                  <a
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary hover:no-underline"
                    href={source.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {source.label}
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/45 p-5">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Se dagens veiledende dieselpris og avgifter
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Oppdatert fra ICE-børsen, Norges Bank og vedtatte avgiftssatser.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Til prisoversikten
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </footer>
      </div>
    </article>
  );
};
