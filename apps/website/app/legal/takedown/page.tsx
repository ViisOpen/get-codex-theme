import type { Metadata } from "next";
import Link from "next/link";
import { SeoPageShell, primaryButtonClass, secondaryButtonClass, sectionClass } from "@/components/SeoPageShell";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Takedown Process",
  description: "How to submit a copyright, trademark, impersonation, privacy, or other legal removal request to Get Codex Theme.",
  alternates: { canonical: absoluteUrl("/legal/takedown") },
};

export default function TakedownPage() {
  return (
    <SeoPageShell
      compact
      eyebrow="Legal and safety"
      title="Takedown process"
      description={<p>A clear route for rights holders, creators, and affected people to request review or removal of public Registry content.</p>}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Legal" }, { label: "Takedown" }]}
      actions={<><Link className={primaryButtonClass} href="/report">Start a private report</Link><Link className={secondaryButtonClass} href="/legal/content-policy">Read the content policy</Link></>}
    >
      <section className={sectionClass}>
        <div className="grid gap-12 lg:grid-cols-[.55fr_1.45fr]">
          <div><p className="text-xs uppercase tracking-[0.2em] text-[#a99cff]">Before submitting</p><h2 className="mt-4 [font-family:var(--font-heading)] text-5xl">Send enough information to act.</h2></div>
          <div className="grid gap-10">
            <section><h3 className="[font-family:var(--font-heading)] text-4xl">Include</h3><ul className="mt-5 grid gap-3 text-white/60"><li>• Your name and a reliable contact address.</li><li>• The exact theme, creator, request, preview, or page URL.</li><li>• The right or policy at issue and your relationship to it.</li><li>• The original work, identity, or legal material that supports the request.</li><li>• The specific action requested and a good-faith statement that the information is accurate.</li></ul></section>
            <section><h3 className="[font-family:var(--font-heading)] text-4xl">What happens next</h3><p className="mt-5 leading-7 text-white/58">We review the report, preserve the minimum necessary evidence, and may temporarily restrict access while the issue is investigated. We may contact the publisher and may share the substance of a claim when needed for a fair response, but will not publish your contact details.</p></section>
            <section><h3 className="[font-family:var(--font-heading)] text-4xl">Outcomes</h3><p className="mt-5 leading-7 text-white/58">A report may result in no action, corrected attribution, a warning, engagement adjustment, temporary restriction, delisting, identity suspension, or removal. Counter-notices and appeals are reviewed using the same evidence-focused process.</p></section>
            <aside className="rounded-3xl border border-[#8e7cff]/30 bg-[#8e7cff]/10 p-7"><strong className="text-lg">Urgent safety or privacy issue?</strong><p className="mt-3 leading-7 text-white/62">State why immediate restriction is necessary in the report. Do not include passwords, access tokens, private keys, or unrelated sensitive personal data.</p></aside>
          </div>
        </div>
      </section>
    </SeoPageShell>
  );
}
