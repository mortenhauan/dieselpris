---
name: news-article-writer
description: Write or revise sourced Norwegian news articles for dieselpris.no, including editorial planning, journalist briefs, mandatory independent fact-checking, and publication readiness. Use for article drafting and revisions; use news-researcher for finding new stories.
---

# News Article Writer for Dieselpris.no

Two-agent editorial workflow: **redaktør** plans, **journalist** writes.

## Audience

Truck drivers, fleet owners, fishers, construction workers, and regular car owners in Norway. They do not read political documents. They want: what happened, what changes for me, when, and how much.

## Editorial Principles

Articles are held to the spirit of the Norwegian press ethics code, adapted for a personal transparency site. See [references/vaar-varsom-plakaten.md](references/vaar-varsom-plakaten.md) for the scoped principles — a mandatory Vær Varsom review is the last step before publication (see step 5 in the redaktør workflow).

1. **Truth and accuracy over agenda.** No political spin. State facts. When something is uncertain, say so clearly.
2. **Write journalism, not meta-commentary.** Tell the story. Never write "how to read this article" — the article IS the explanation.
3. **The reader will not click your sources.** The article must stand alone. Sources are for verification, not comprehension.
4. **Write as if you were there.** For backdated articles, write from the perspective of that date. Do not reference future events.
5. **Concrete over abstract.** "170 kroner spart per fylling" beats "merkbar besparelse". Always calculate practical examples.
6. **Name the fuel types separately.** Autodiesel, anleggsdiesel, and sjøfart are different. Never say just "diesel" when the rules differ.
7. **Norwegian bokmål.** Plain, direct language. Short paragraphs. No political or bureaucratic jargon.

## Redaktør Workflow

When the user wants new articles, act as redaktør first. Morten delegates the editorial decision on dieselpris.no to the agent. In a task that permits website publication, decide whether to publish and carry the decision through without asking for per-article approval. Publish only timely, useful, sufficiently sourced stories that pass both independent checks. Follow any narrower scope for the current task or scheduled run. Social publishing requires separate authorization.

### 1. Evaluate sources

For each source URL, determine:

- What actually happened (specific decision, date, numbers)
- Who it affects (which fuel types, which users)
- Is it newsworthy for our audience? (Skip procedural/technical saker that don't affect pump prices)

### 2. Plan articles

Decide which articles to write. Consider:

- **Nyhet**: Something concrete changed (tax rate, law, implementation)
- **Forklart**: A complex topic needs plain-language explanation
- **Bakgrunn**: A story behind the story (political process, historical context)
- Does this fill a gap in the existing timeline? Read `lib/news-articles.ts` for current coverage.
- Would a truck driver or fisher care about this?

### 3. Dispatch journalist subagents

Launch one subagent per article with a detailed brief. See [references/journalist-brief.md](references/journalist-brief.md) for the complete prompt template.
Use background subagents with an explicit model and reasoning effort supported
by the current host (in Codex: `gpt-6.1-sol`, `high`). Start them with fresh
context and give them the brief, source URLs, and relevant file paths rather
than inheriting the editor's entire conversation. Queue work within the host's
concurrency limit. If delegation is unavailable, write the draft directly;
the mandatory independent review below still applies.

### 4. Register and verify

After journalists deliver:

- Keep working drafts under `editorial/drafts/`. When you select a story for publication, prepare the route and index entry locally for review. Push them only once the final version passes both reviews and the production build.
- Run `pnpm dlx ultracite check` and `pnpm typecheck`
- Verify article reads like journalism, not a government summary

### 5. Mandatory independent fact-checking

Every new article and every revision must be checked before publication.
Different model families, external providers, and API keys are **not required**.
Use available models; independence comes from separate review contexts and
checking original sources, not from provider names.

Run two background reviewers in parallel with fresh context and explicit
supported model settings (in Codex: `gpt-6.1-sol`, `high` for both):

1. **Facts and calculations:** verify every factual claim against original
   sources, reproduce calculations, and check units, fuel types, dates,
   market references, and effective tax rates.
2. **Editorial and source review:** independently read the sources and article;
   challenge headline, lead, causal claims, omissions, uncertainty, and the
   scoped Vær Varsom principles. Cross-check central numbers as well.

Give both reviewers the article path, source URLs, review focus, and
[references/fact-checking.md](references/fact-checking.md). Both must read that
protocol and the scoped Vær Varsom reference. Do not give them another
reviewer's verdict or tell them the draft is already correct. Reviewers must
not edit the article.

Collect both reports. Resolve every blocking finding from either reviewer;
re-run the affected checks against the final text after corrections. If a
correction materially changes the story or numbers, repeat both reviews.
Keep a compact record of sources, findings, corrections, and final verdicts
in the task response. Technical checks alone do not constitute fact-checking.

If independent review or required source access is unavailable, report the
missing check and leave the article as a draft. Do not claim approval or
publish an unchecked article. When publication is within the current task scope, make the final editorial decision, commit only the reviewed files, push to the production branch, and verify the live article, news index and sitemap. Record the decision and the reviews under `editorial/`.

## Article Technical Spec

For approved publication, each article is a static Next.js route at `app/nyheter/{slug}/page.tsx`.

### File structure

```tsx
import type { Metadata } from "next";
import { Header } from "@/components/header";
import { NewsArticleLayout } from "@/components/news-article-layout";
import type { NewsSource } from "@/lib/news-articles";
import { SITE_URL } from "@/lib/site-url";

const TITLE = "...";
const DESCRIPTION = "..."; // SEO description, max ~155 chars
const SLUG = "...";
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
  },
  title: TITLE,
  twitter: {
    card: "summary_large_image",
    description: DESCRIPTION,
    title: TITLE,
  },
};

const SOURCES: NewsSource[] = [
  { href: "https://...", label: "Regjeringen: ..." },
];

const Page = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header activeNav="news" variant="content" />
      <main>
        <NewsArticleLayout
          canonicalUrl={CANONICAL}
          category="Nyhet"
          publishedAtIso="2026-03-30T13:00:00+02:00"
          sources={SOURCES}
          title={TITLE}
        >
          {/* Article body as JSX children */}
        </NewsArticleLayout>
      </main>
    </div>
  );
};
export default Page;
```

### Categories

| Category   | Use for                    |
| ---------- | -------------------------- |
| `Nyhet`    | Something concrete changed |
| `Forklart` | Plain-language explainer   |
| `Bakgrunn` | Story behind the story     |

### Content elements

- **Lead paragraph**: `<p className="text-lg font-medium">` — most important fact first
- **Headings**: `<h2 className="text-xl font-bold">`
- **Body**: Plain `<p>` tags
- **Lists**: `<ul className="list-disc space-y-1.5 pl-5">`
- **Fact box**: `<div className="rounded-2xl border border-border bg-secondary/40 p-5">`
- **Confirmed status**: `<div className="rounded-2xl border border-accent/25 bg-accent/8 p-5">`
- **Waiting status**: `<div className="rounded-2xl border border-amber-500/25 bg-amber-500/8 p-5">`
- **Tables**: `<div className="overflow-x-auto"><table className="w-full text-sm">` with `<th className="text-left py-3 px-4 font-semibold text-foreground border-b border-border">`
- **Blockquotes**: `<blockquote className="border-l-4 border-accent/50 pl-5 italic text-muted-foreground">`

### Constraints

- No article length or line-count cap; accuracy, sources, and depth determine length
- Max 155 characters for SEO description
- Slug: lowercase ASCII, hyphens only
- Function style: `const Page = () => {`
- Always include at least one source from the original public record

### Index registration

Add an entry to `lib/news-articles.ts` only for an article selected for publication within the task scope. Drafts stay under `editorial/drafts/`, outside `app/`. Never backdate a new draft. For substantive revisions preserve `publishedAtIso`, set `modifiedAtIso` and `updateNote` on the index entry; the article layout and sitemap use those fields.

Approved index entry:

```ts
{
  category: "Nyhet",
  intro: "One-sentence summary for the listing card.",
  publishedAtIso: "2026-03-30T13:00:00+02:00",
  slug: "the-slug",
  title: "The title",
},
```

The array is auto-sorted newest-first. Sitemap picks up slugs automatically.

## Article Quality Checklist

Before marking an article done:

- Opens with what matters to the reader, not background
- Includes at least one concrete calculation (kr saved per filling, yearly cost)
- Names specific fuel types when rules differ
- No meta-commentary ("this article explains..." or "we recommend reading...")
- New articles are never backdated; historical revisions preserve publication dates and clearly date later additions.
- Dates are correct (check calendar — does the weekday match?)
- Numbers match the cited sources exactly
- Sources are linked in the footer
- SEO metadata is set with canonical URL
- For approved publication only: entry added to news index
- Lint and typecheck pass
- Both independent fact-check reports complete, corrections rechecked, and no unresolved blockers
- Vær Varsom review completed with no unresolved breaches
- Preserve existing URL slugs when revising articles
