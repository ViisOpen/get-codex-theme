import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ThemeCard } from "@/components/ThemeCard";
import { JsonLd, SeoPageShell, secondaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { absoluteUrl } from "@/lib/site";
import { getThemeCollection, listCollectionThemes, themeCollections } from "@/lib/theme-collections";

export function generateStaticParams() {
  return themeCollections.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const collection = getThemeCollection((await params).slug);
  if (!collection) return {};
  return { title: collection.name, description: collection.description, alternates: { canonical: absoluteUrl(`/collections/${collection.slug}`) } };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const collection = getThemeCollection((await params).slug);
  if (!collection) notFound();
  const themes = await listCollectionThemes(collection);
  return (
    <SeoPageShell
      eyebrow={collection.eyebrow}
      title={collection.name}
      description={<p>{collection.description}</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Collections", href: "/collections" }, { label: collection.name }]}
      actions={<Link className={secondaryButtonClass} href="/collections">All collections</Link>}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: collection.name, description: collection.description, url: absoluteUrl(`/collections/${collection.slug}`), mainEntity: { "@type": "ItemList", numberOfItems: themes.length, itemListElement: themes.map((theme, index) => ({ "@type": "ListItem", position: index + 1, name: theme.name, url: absoluteUrl(`/themes/${theme.slug}`) })) } }} />
      <section className={sectionClass}>
        {themes.length ? <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">{themes.map((theme) => <ThemeCard key={theme.slug} theme={theme} />)}</div> : <div className="rounded-3xl border border-dashed border-white/15 p-12 text-center"><h2 className="[font-family:var(--font-heading)] text-4xl">The first release is still being made.</h2><p className="mx-auto mt-4 max-w-xl leading-7 text-white/55">This collection stays empty until a published pack actually matches its criteria.</p><Link className="mt-6 inline-flex text-[#b8adff]" href="/requests">Request a direction →</Link></div>}
      </section>
    </SeoPageShell>
  );
}
