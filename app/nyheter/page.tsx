import type { Metadata } from "next";

import { Header } from "@/components/header";
import { NewsFeed } from "@/components/news-feed";
import { SITE_URL } from "@/lib/site-url";

const canonical = `${SITE_URL}/nyheter`;
const description =
  "Kildebelagte nyheter og forklaringer om dieselpris, råvaremarked, kronekurs og norske drivstoffavgifter for bilister og flåteeiere.";
const title = "Nyheter og forklaringer om dieselpris | Dieselpris.no";

export const metadata: Metadata = {
  alternates: { canonical },
  description,
  openGraph: {
    description,
    siteName: "Dieselpris.no",
    title,
    url: canonical,
  },
  title,
  twitter: {
    card: "summary_large_image",
    description,
    title,
  },
};

const Page = () => (
  <div className="min-h-screen bg-background">
    <Header activeNav="news" variant="content" />
    <main>
      <NewsFeed />
    </main>
  </div>
);

export default Page;
