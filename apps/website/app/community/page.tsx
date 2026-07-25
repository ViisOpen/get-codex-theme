import type { Metadata } from "next";
import Link from "next/link";
import { ThemeCard } from "@/components/ThemeCard";
import { JsonLd, SeoPageShell, primaryButtonClass, secondaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { listCreatorSummaries } from "@/lib/community";
import { absoluteUrl } from "@/lib/site";
import { safeListGalleryThemes } from "@/lib/theme-gallery.server";

export const metadata: Metadata = {
  title: "Community",
  description: "Discover community-published Codex themes, public creators, editorial collections, and open design requests.",
  alternates: { canonical: absoluteUrl("/community") },
};

export default async function CommunityPage() {
  const [themes, creators] = await Promise.all([safeListGalleryThemes(), listCreatorSummaries("rising")]);
  const communityThemes = themes.filter((theme) => theme.source === "community");
  const risingCreators = creators.filter((creator) => !creator.firstParty).slice(0, 6);
  return (
    <SeoPageShell
      eyebrow="Community"
      title={<>Themes become useful.<br /><em className="text-white/62">When people make them real.</em></>}
      description={<p>Follow public creator identities, discover validated releases, collect strong workspace directions, or ask the community to build what is missing.</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Community" }]}
      actions={<><Link className={primaryButtonClass} href="/creators">Explore creators</Link><Link className={secondaryButtonClass} href="/requests">Open requests</Link></>}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Get Codex Theme community", url: absoluteUrl("/community") }} />
      <section className={sectionClass}>
        <div className="grid gap-5 md:grid-cols-3">
          <CommunityLink href="/creators" label="Creators" title="Public work, public identity." copy="Discover makers through platform-scoped GitHub and X profiles." />
          <CommunityLink href="/collections" label="Collections" title="Find the right visual system." copy="Browse editorial groups based on design and validation evidence." />
          <CommunityLink href="/requests" label="Requests" title="Make the missing theme visible." copy="Vote on a direction or claim a brief to build with Codex." />
        </div>
      </section>
      <section className="border-y border-white/10 bg-white/[0.025]"><div className={sectionClass}><div className="mb-10 flex items-end justify-between gap-5"><div><p className="text-xs uppercase tracking-[0.2em] text-[#a99cff]">Community releases</p><h2 className="mt-4 [font-family:var(--font-heading)] text-5xl">Recently published.</h2></div><Link className="text-sm text-[#b8adff]" href="/collections/community-releases">View collection →</Link></div>{communityThemes.length ? <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">{communityThemes.slice(0, 6).map((theme) => <ThemeCard key={theme.slug} theme={theme} />)}</div> : <p className="rounded-3xl border border-dashed border-white/15 p-10 text-white/55">No community release is public yet. The first validated publish will appear here automatically.</p>}</div></section>
      {risingCreators.length ? <section className={sectionClass}><div className="mb-8"><p className="text-xs uppercase tracking-[0.2em] text-[#a99cff]">Rising creators</p><h2 className="mt-4 [font-family:var(--font-heading)] text-5xl">Recent momentum.</h2></div><div className="grid gap-4 md:grid-cols-3">{risingCreators.map((creator) => <Link className="rounded-2xl border border-white/10 p-6 hover:border-white/25" href={creator.href} key={creator.href}><span className="text-xs uppercase tracking-[0.15em] text-white/42">{creator.platform} · {creator.trustLabel}</span><h3 className="mt-5 [font-family:var(--font-heading)] text-3xl">{creator.displayName}</h3><p className="mt-2 text-sm text-white/48">{creator.themeCount} themes · {creator.risingScore} recent score</p></Link>)}</div></section> : null}
    </SeoPageShell>
  );
}

function CommunityLink({ href, label, title, copy }: { href: string; label: string; title: string; copy: string }) {
  return <Link className="group min-h-64 rounded-3xl border border-white/10 bg-white/[0.035] p-7 transition hover:-translate-y-1 hover:border-white/25" href={href}><span className="text-xs uppercase tracking-[0.18em] text-[#a99cff]">{label}</span><h2 className="mt-10 [font-family:var(--font-heading)] text-4xl">{title}</h2><p className="mt-4 leading-7 text-white/55">{copy}</p><span className="mt-7 inline-flex text-sm text-[#b8adff]">Explore <span className="ml-2 transition-transform group-hover:translate-x-1">→</span></span></Link>;
}
