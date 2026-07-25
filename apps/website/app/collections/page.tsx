import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, SeoPageShell, primaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { themeCollections, listCollectionThemes } from "@/lib/theme-collections";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Theme Collections",
  description: "Browse editorial Codex theme collections organized by workspace mode, visual direction, creator source, and validated component coverage.",
  alternates: { canonical: absoluteUrl("/collections") },
};

export default async function CollectionsPage() {
  const collections = await Promise.all(themeCollections.map(async (collection) => ({ ...collection, count: (await listCollectionThemes(collection)).length })));
  return (
    <SeoPageShell
      eyebrow="Editorial collections"
      title={<>Find a visual system.<br /><em className="text-white/62">Not just a wallpaper.</em></>}
      description={<p>Curated paths through published packs, using visible design qualities and validation evidence instead of paid placement.</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Collections" }]}
      actions={<Link className={primaryButtonClass} href="/themes">Browse every theme</Link>}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Codex theme collections", url: absoluteUrl("/collections"), mainEntity: { "@type": "ItemList", itemListElement: collections.map((collection, index) => ({ "@type": "ListItem", position: index + 1, name: collection.name, url: absoluteUrl(`/collections/${collection.slug}`) })) } }} />
      <section className={sectionClass}>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection, index) => <Link className="group min-h-72 rounded-3xl border border-white/10 bg-white/[0.035] p-7 transition hover:-translate-y-1 hover:border-white/25" href={`/collections/${collection.slug}`} key={collection.slug}><div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-white/48"><span>{collection.eyebrow}</span><span>{String(index + 1).padStart(2, "0")}</span></div><h2 className="mt-12 [font-family:var(--font-heading)] text-4xl">{collection.name}</h2><p className="mt-4 leading-7 text-white/56">{collection.description}</p><div className="mt-7 flex flex-wrap gap-2">{collection.tags.map((tag) => <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/52" key={tag}>{tag}</span>)}</div><span className="mt-8 inline-flex text-sm text-[#b8adff]">{collection.count} published {collection.count === 1 ? "theme" : "themes"} →</span></Link>)}
        </div>
      </section>
    </SeoPageShell>
  );
}
