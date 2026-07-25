import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { DocsCodeBlock } from "@/components/DocsCodeBlock";
import { DocsShell } from "@/components/DocsShell";
import { JsonLd } from "@/components/SeoPageShell";
import { docSectionId, getProductDoc, productDocs } from "@/lib/docs";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return productDocs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = getProductDoc(slug);
  if (!doc) return {};
  return { title: `${doc.title} · Documentation`, description: doc.summary, alternates: { canonical: absoluteUrl(`/docs/${slug}`) } };
}

export default async function ProductDocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getProductDoc(slug);
  if (!doc) notFound();
  const index = productDocs.findIndex((item) => item.slug === doc.slug);
  const previous = productDocs[index - 1];
  const next = productDocs[index + 1];
  const toc = doc.sections.map((section) => ({ href: `#${docSectionId(section.heading)}`, label: section.heading }));

  return (
    <DocsShell activeSlug={doc.slug} description={doc.summary} title={doc.title} toc={toc}>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TechArticle", headline: doc.title, description: doc.summary, url: absoluteUrl(`/docs/${doc.slug}`) }} />
      <article className="docs-article">
        {doc.sections.map((section, sectionIndex) => (
          <section id={docSectionId(section.heading)} key={section.heading}>
            <p className="docs-section-index">{String(sectionIndex + 1).padStart(2, "0")}</p>
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets ? (
              <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            ) : null}
            {section.code ? <DocsCodeBlock code={section.code} /> : null}
          </section>
        ))}
      </article>
      <nav aria-label="Documentation pages" className="docs-pagination">
        {previous ? (
          <Link href={`/docs/${previous.slug}`}>
            <ArrowLeft aria-hidden="true" size={17} />
            <span><small>Previous</small><strong>{previous.title}</strong></span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/docs/${next.slug}`}>
            <span><small>Next</small><strong>{next.title}</strong></span>
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
        ) : null}
      </nav>
    </DocsShell>
  );
}
