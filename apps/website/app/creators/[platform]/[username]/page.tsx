import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ThemeCard } from "@/components/ThemeCard";
import { JsonLd, SeoPageShell, secondaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { creatorIdentityRecord, getCreatorSummary } from "@/lib/community";
import { absoluteUrl } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ platform: string; username: string }> }): Promise<Metadata> {
  const { platform, username } = await params;
  const creator = await getCreatorSummary(platform, username);
  if (!creator) return {};
  return { title: `${creator.displayName} · Theme Creator`, description: `Published Codex themes attributed to ${creator.displayName} on ${creator.platform === "github" ? "GitHub" : "X"}.`, alternates: { canonical: absoluteUrl(creator.href) } };
}

export default async function CreatorPage({ params }: { params: Promise<{ platform: string; username: string }> }) {
  const { platform, username } = await params;
  const creator = await getCreatorSummary(platform, username);
  if (!creator) notFound();
  const identity = await creatorIdentityRecord(creator.platform, creator.username);
  const identityNotice = creator.platform === "github" ? "GitHub identity linked through account sign-in." : "Publisher-provided X profile. Get Codex Theme does not use the X API to verify ownership.";
  return (
    <SeoPageShell
      eyebrow={`${creator.platform} creator`}
      title={creator.displayName}
      description={<><p>{identityNotice}</p><p className="mt-3 text-sm text-white/45">Public attribution only. Internal account identifiers and contact details are never shown.</p></>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Creators", href: "/creators" }, { label: creator.displayName }]}
      actions={<><a className={secondaryButtonClass} href={creator.profileUrl} rel="noreferrer me" target="_blank">Open @{creator.username} on {creator.platform === "github" ? "GitHub" : "X"} ↗</a><Link className={secondaryButtonClass} href="/creators">All creators</Link></>}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", name: creator.displayName, url: absoluteUrl(creator.href), mainEntity: { "@type": "Person", name: creator.displayName, sameAs: creator.profileUrl } }} />
      <section className={sectionClass}>
        <div className="mb-12 grid gap-4 sm:grid-cols-4"><Metric label="Published themes" value={creator.themeCount} /><Metric label="Likes" value={creator.likeCount} /><Metric label="Downloads" value={creator.downloadCount} /><Metric label="Identity status" value={identity?.status === "active" || !identity ? "Active" : identity.status} /></div>
        <div className="mb-10"><p className="text-xs uppercase tracking-[0.2em] text-[#a99cff]">Published work</p><h2 className="mt-4 [font-family:var(--font-heading)] text-5xl">Themes by {creator.displayName}</h2></div>
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">{creator.themes.map((theme) => <ThemeCard key={theme.slug} theme={theme} />)}</div>
      </section>
    </SeoPageShell>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5"><strong className="[font-family:var(--font-heading)] text-3xl capitalize">{value}</strong><p className="mt-1 text-xs uppercase tracking-[0.14em] text-white/42">{label}</p></div>;
}
