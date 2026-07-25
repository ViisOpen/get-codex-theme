import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, SeoPageShell, primaryButtonClass, secondaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Why Get Codex Theme exists, how its open theme format works, and the principles behind its creator-attributed community Registry.",
  alternates: { canonical: absoluteUrl("/about") },
};

const principles = [
  ["Creator identity first", "Published work is attributed to a public GitHub or X identity. Platform-scoped profile pages keep attribution useful without exposing internal account identifiers."],
  ["Automation with boundaries", "Codex can create, validate, test, and publish, but server-side checks, separate capabilities, explicit confirmation, and reversible local changes remain authoritative."],
  ["Inspect before trust", "The pack format, CLI, local runtime, validators, restoration path, and first-party themes are open source and testable."],
  ["Free community infrastructure", "Browsing, creating, publishing, and installing are designed as a free public workflow. Rankings use observable community activity, not paid placement."],
];

export default function AboutPage() {
  return (
    <SeoPageShell
      eyebrow="About the project"
      title={<>A home for themes.<br /><em className="text-white/62">Built around their makers.</em></>}
      description={<p>Get Codex Theme is an independent, open-source theme format, local toolchain, and creator-attributed public Registry for Codex Desktop.</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      actions={<><Link className={primaryButtonClass} href="/themes">Explore published themes</Link><a className={secondaryButtonClass} href={site.github} rel="noreferrer" target="_blank">Inspect the source ↗</a></>}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", name: "About Get Codex Theme", description: metadata.description, url: absoluteUrl("/about") }} />
      <section className={sectionClass}>
        <div className="grid gap-14 lg:grid-cols-[.65fr_1.35fr]">
          <div><p className="text-xs uppercase tracking-[0.2em] text-[#a99cff]">Why it exists</p><h2 className="mt-4 [font-family:var(--font-heading)] text-5xl">Personal software should feel personal.</h2></div>
          <div className="grid gap-6 text-lg font-light leading-8 text-white/62">
            <p>Codex is where people spend real working hours. Themes can make that space calmer, clearer, more accessible, or simply more expressive—but only when installation is reversible, authorship is visible, and distribution is accountable.</p>
            <p>The project separates three things that are often blurred together: a portable theme pack, a local compatibility layer, and a public Registry. That separation makes every change easier to inspect, validate, and restore.</p>
          </div>
        </div>
        <div className="mt-16 grid gap-4 md:grid-cols-2">
          {principles.map(([title, copy], index) => <article className="rounded-3xl border border-white/10 bg-white/[0.035] p-7" key={title}><span className="text-xs tracking-[0.18em] text-white/45">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-8 [font-family:var(--font-heading)] text-4xl">{title}</h3><p className="mt-4 leading-7 text-white/56">{copy}</p></article>)}
        </div>
      </section>
      <section className="border-y border-white/10 bg-white/[0.025]"><div className={`${sectionClass} grid gap-8 lg:grid-cols-[1fr_.8fr] lg:items-center`}><div><p className="text-xs uppercase tracking-[0.2em] text-[#a99cff]">Independent project</p><h2 className="mt-4 [font-family:var(--font-heading)] text-5xl">Not affiliated with OpenAI.</h2></div><div><p className="leading-7 text-white/58">Get Codex Theme is an unofficial community project. It does not claim endorsement by OpenAI, GitHub, X, or creators whose public profile links appear as attribution.</p><div className="mt-6 flex flex-wrap gap-3"><Link className={secondaryButtonClass} href="/docs/security">Security model</Link><Link className={secondaryButtonClass} href="/legal/content-policy">Content policy</Link></div></div></div></section>
    </SeoPageShell>
  );
}
