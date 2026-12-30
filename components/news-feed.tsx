"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { formatNewsDate, NEWS_INDEX } from "@/lib/news-articles";
import { cn } from "@/lib/utils";

const ALL_CATEGORY = "Alle";

export const NewsFeed = () => {
  const [selectedCategory, setSelectedCategory] =
    useState<string>(ALL_CATEGORY);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of NEWS_INDEX) {
      counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
    }
    return [
      { count: NEWS_INDEX.length, name: ALL_CATEGORY },
      ...["Nyhet", "Forklart", "Bakgrunn"]
        .filter((cat) => counts.has(cat))
        .map((name) => ({ count: counts.get(name) ?? 0, name })),
    ];
  }, []);

  const filtered = useMemo(
    () =>
      selectedCategory === ALL_CATEGORY
        ? NEWS_INDEX
        : NEWS_INDEX.filter((entry) => entry.category === selectedCategory),
    [selectedCategory]
  );

  const [leadStory, ...restStories] = filtered;

  return (
    <section className="bg-background py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Nyheter og forklaringer
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground md:text-lg">
            Kildebelagte saker om dieselpris, avgifter og politiske vedtak for
            bilister og flåteeiere. Artiklene beskriver situasjonen på
            publiseringsdatoen.
          </p>
        </div>

        <fieldset className="mt-8 flex flex-wrap gap-2">
          <legend className="sr-only">Filtrer etter kategori</legend>
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setSelectedCategory(cat.name);
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    isActive
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground/80"
                  )}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </fieldset>

        {leadStory ? (
          <Link
            href={`/nyheter/${leadStory.slug}`}
            className="group mt-8 block rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40 md:p-8"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="secondary">{leadStory.category}</Badge>
              <time
                className="text-sm text-muted-foreground"
                dateTime={leadStory.publishedAtIso}
              >
                {formatNewsDate(leadStory.publishedAtIso)}
              </time>
              {leadStory.modifiedAtIso ? (
                <span className="text-xs text-muted-foreground">
                  · Oppdatert {formatNewsDate(leadStory.modifiedAtIso)}
                </span>
              ) : null}
            </div>
            <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary md:text-3xl">
              {leadStory.title}
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
              {leadStory.intro}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              Les hele saken
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          </Link>
        ) : null}

        {restStories.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {restStories.map((entry) => (
              <Link
                key={entry.slug}
                href={`/nyheter/${entry.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 md:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{entry.category}</Badge>
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={entry.publishedAtIso}
                    >
                      {formatNewsDate(entry.publishedAtIso)}
                    </time>
                    {entry.modifiedAtIso ? (
                      <span className="text-xs text-muted-foreground">
                        · Oppdatert {formatNewsDate(entry.modifiedAtIso)}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-2.5 text-lg font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {entry.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {entry.intro}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Les mer
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};
