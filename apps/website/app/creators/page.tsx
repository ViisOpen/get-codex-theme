import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, SeoPageShell, primaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { CREATOR_SORT_IDS, listCreatorSummaries, type CreatorSort } from "@/lib/community";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Theme Creators",
  description: "Discover Codex theme creators through their public GitHub or X identity and the validated themes they have published.",
  alternates: { canonical: absoluteUrl("/creators") },
};

const sortLabels: Record<CreatorSort, string> = { featured: "Featured", published: "Most published", liked: "Most liked", downloaded: "Most downloaded", rising: "Rising", new: "New" };

export default async function CreatorsPage({ searchParams }: { searchParams: Promise<{ sort?: string }> }) {
  const rawSort = (await searchParams).sort;
  const sort: CreatorSort = CREATOR_SORT_IDS.includes(rawSort as CreatorSort) ? rawSort as CreatorSort : "featured";
  const creators = await listCreatorSummaries(sort);
  const community = creators.filter((creator) => !creator.firstParty);
  const project = creators.filter((creator) => creator.firstParty);
  return (
    <SeoPageShell
      eyebrow="Public creator identities"
      title={<>The people behind<br /><em className="text-white/62">the workspace.</em></>}
      description={<p>Creator pages are keyed by public GitHub or X identity. GitHub is linked through sign-in; X is clearly labeled as publisher-provided.</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Creators" }]}
      actions={<Link className={primaryButtonClass} href="/publish">Publish under your identity</Link>}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Codex theme creators", url: absoluteUrl("/creators") }} />
      <section className={sectionClass}>
        <nav className="mb-10 flex flex-wrap gap-2" aria-label="Sort creators">{CREATOR_SORT_IDS.map((id) => <Link aria-current={sort === id ? "page" : undefined} className={`rounded-full border px-4 py-2 text-sm transition ${sort === id ? "border-[#a99cff]/60 bg-[#a99cff]/15 text-white" : "border-white/10 text-white/55 hover:border-white/25 hover:text-white"}`} href={`/creators?sort=${id}`} key={id}>{sortLabels[id]}</Link>)}</nav>
        {community.length ? <CreatorGrid creators={community} title="Community creators" /> : <div className="rounded-3xl border border-dashed border-white/15 p-10"><p className="text-xs uppercase tracking-[0.18em] text-[#a99cff]">Community creators</p><h2 className="mt-4 [font-family:var(--font-heading)] text-4xl">The first public profile appears with the first community release.</h2><p className="mt-4 text-white/55">No placeholder accounts or invented rankings.</p></div>}
        {project.length ? <div className="mt-16"><CreatorGrid creators={project} title="Project releases" /></div> : null}
      </section>
    </SeoPageShell>
  );
}

function CreatorGrid({ creators, title }: { creators: Awaited<ReturnType<typeof listCreatorSummaries>>; title: string }) {
  return <section><div className="mb-6 flex items-end justify-between"><h2 className="[font-family:var(--font-heading)] text-4xl">{title}</h2><span className="text-sm text-white/45">{creators.length} {creators.length === 1 ? "identity" : "identities"}</span></div><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{creators.map((creator) => <Link className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 transition hover:-translate-y-0.5 hover:border-white/25" href={creator.href} key={`${creator.platform}:${creator.usernameNormalized}`}><div className="flex items-center justify-between"><span className="rounded-full border border-white/12 px-3 py-1 text-xs uppercase tracking-[0.14em] text-white/55">{creator.platform}</span><span className="text-xs text-white/42">{creator.trustLabel}</span></div><h3 className="mt-8 [font-family:var(--font-heading)] text-4xl">{creator.displayName}</h3><p className="mt-2 text-sm text-white/48">@{creator.username}</p><dl className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center"><div><dt className="text-xl">{creator.themeCount}</dt><dd className="text-xs text-white/42">Themes</dd></div><div><dt className="text-xl">{creator.likeCount}</dt><dd className="text-xs text-white/42">Likes</dd></div><div><dt className="text-xl">{creator.downloadCount}</dt><dd className="text-xs text-white/42">Downloads</dd></div></dl></Link>)}</div></section>;
}
