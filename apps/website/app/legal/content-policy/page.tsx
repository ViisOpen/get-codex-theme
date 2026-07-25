import type { Metadata } from "next";
import Link from "next/link";
import { SeoPageShell, primaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Content Policy",
  description: "Rules for themes, previews, public copy, creator profiles, and community requests published on Get Codex Theme.",
  alternates: { canonical: absoluteUrl("/legal/content-policy") },
};

const rules = [
  ["Rights and provenance", "Only publish work you created or are permitted to redistribute. Asset records must name the source, rights holder, and exact permission. A reference image is not redistribution permission."],
  ["No deceptive affiliation", "Do not imply that a theme is official, sponsored, endorsed, or created by a person or organization without evidence. Brand-inspired themes must remain clearly unofficial."],
  ["Safe, useful content", "No malware, executable pack hooks, credential collection, harassment, sexual exploitation, graphic violence, hateful content, doxxing, or instructions intended to cause harm."],
  ["Honest previews and copy", "Previews must represent the submitted theme and remain privacy-safe. Taglines, descriptions, and design stories must be factual, distinct, and free of spam, hidden text, keyword stuffing, or fabricated claims."],
  ["Authentic community activity", "Do not manipulate downloads, likes, votes, requests, creator identity, or rankings. Automated traffic and coordinated inauthentic engagement may be removed from counts or blocked."],
  ["Creator identity", "GitHub attribution is linked through sign-in. X attribution is a publisher-provided public profile URL and is labeled accordingly. Impersonation, contested identities, and misleading usernames may be suspended."],
];

export default function ContentPolicyPage() {
  return (
    <SeoPageShell
      compact
      eyebrow="Legal and safety"
      title="Content policy"
      description={<p>These rules keep the Registry useful, attributable, lawful, and safe to install. They apply to packs, assets, previews, public copy, profiles, requests, and engagement.</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Legal" }, { label: "Content Policy" }]}
      actions={<Link className={primaryButtonClass} href="/report">Report a concern</Link>}
    >
      <section className={sectionClass}>
        <p className="mb-12 text-sm text-white/48">Effective July 23, 2026</p>
        <div className="grid gap-5">
          {rules.map(([title, copy], index) => <section className="grid gap-5 rounded-3xl border border-white/10 bg-white/[0.035] p-7 md:grid-cols-[.08fr_.92fr]" key={title}><span className="text-xs tracking-[0.18em] text-[#a99cff]">{String(index + 1).padStart(2, "0")}</span><div><h2 className="[font-family:var(--font-heading)] text-4xl">{title}</h2><p className="mt-4 max-w-3xl leading-7 text-white/58">{copy}</p></div></section>)}
        </div>
        <section className="mt-14 border-t border-white/10 pt-12"><h2 className="[font-family:var(--font-heading)] text-4xl">Enforcement</h2><p className="mt-5 max-w-3xl leading-7 text-white/58">We may reject, delist, restrict, or remove content; discount manipulated engagement; suspend an identity; preserve evidence needed to investigate a report; and prevent repeat abuse. Automated validation reduces risk but does not guarantee that every issue is detected.</p><p className="mt-4 max-w-3xl leading-7 text-white/58">If you believe content violates this policy, use the private report form. For copyright and legal removal requests, follow the takedown process.</p></section>
      </section>
    </SeoPageShell>
  );
}
