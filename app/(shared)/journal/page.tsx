import type { Metadata } from "next";
import { TrustStrip } from "@/components/brand/trust-strip";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { contentProvider } from "@/lib/providers";
import { buildMetadata } from "@/lib/seo";
import { JournalBrowser } from "./_components/journal-browser";

export const metadata: Metadata = buildMetadata({
  title: "The Nadeon Journal",
  description: "To be confirmed",
  pathname: "/journal",
});

export default async function HumanJournalPage() {
  const [page, articles] = await Promise.all([
    contentProvider.getJournalPage("human"),
    contentProvider.listJournalArticles("human"),
  ]);

  if (!page) return null;
  return (
    <>
      <AnnouncementBar line="human" />
      <Header variant="human" />
      <JournalBrowser page={page} articles={articles} />
      <TrustStrip line="human" />
      <Footer line="human" />
    </>
  );
}
