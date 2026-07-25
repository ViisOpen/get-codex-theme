import type { Metadata } from "next";
import { listThemeRequests } from "@/app/api/_lib/theme-requests";
import { RequestBoard } from "@/components/RequestBoard";
import { JsonLd, SeoPageShell, sectionClass } from "@/components/SeoPageShell";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Theme Requests",
  description: "Request an original Codex theme direction, vote for useful ideas, or claim a community brief under your public creator identity.",
  alternates: { canonical: absoluteUrl("/requests") },
};

export default async function RequestsPage() {
  let requests: Awaited<ReturnType<typeof listThemeRequests>> = [];
  try { requests = await listThemeRequests(); }
  catch { /* The public page remains usable before the local migration is applied. */ }
  return (
    <SeoPageShell
      eyebrow="Community requests"
      title={<>Ask for the theme.<br /><em className="text-white/62">Then help make it.</em></>}
      description={<p>Signed-in members can publish and vote on concise briefs. Creators claim work with the same public GitHub or X identity used for publishing.</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Community", href: "/community" }, { label: "Requests" }]}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Codex theme requests", url: absoluteUrl("/requests") }} />
      <section className={sectionClass}><RequestBoard initialRequests={requests} /></section>
    </SeoPageShell>
  );
}
