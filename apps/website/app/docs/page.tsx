import { ArrowRight, CheckCircle, GithubLogo, Package } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { DocsCodeBlock } from "@/components/DocsCodeBlock";
import { DocsShell } from "@/components/DocsShell";
import { JsonLd } from "@/components/SeoPageShell";
import { CLI_COMMAND, CLI_RELEASE } from "@/lib/distribution";
import { docNavigationGroups, productDocs } from "@/lib/docs";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Install, create, validate, publish, restore, and secure Codex Desktop themes with the Get Codex Theme format and CLI.",
  alternates: { canonical: absoluteUrl("/docs") },
};

const quickStart = [
  {
    title: "Choose a published theme",
    body: "Browse the Registry and start with a pack that already includes validation evidence and a restore-compatible manifest.",
    link: { href: "/themes", label: "Browse published themes" },
  },
  {
    title: "Install and select",
    body: "Use one pinned CLI command. Installation records the previous active state before changing the local selection.",
    code: `${CLI_COMMAND} use codexhub`,
  },
  {
    title: "Verify the local state",
    body: "Confirm the selected theme and diagnose runtime requirements before deciding whether Codex should restart.",
    code: `${CLI_COMMAND} status --json\n${CLI_COMMAND} doctor --json`,
  },
  {
    title: "Restore when needed",
    body: "Return to the state recorded before selection. Restoration remains explicit and independently available.",
    code: `${CLI_COMMAND} restore`,
  },
] as const;

export default function DocsPage() {
  return (
    <DocsShell
      description="From first install to trusted release: one maintained reference for theme users, creators, contributors, and coding agents."
      headerActions={
        <>
          <a href="https://www.npmjs.com/package/get-codex-theme" rel="noreferrer" target="_blank">
            <Package aria-hidden="true" size={17} /> npm · {CLI_RELEASE}
          </a>
          <a href={site.github} rel="noreferrer" target="_blank">
            <GithubLogo aria-hidden="true" size={17} /> Repository
          </a>
        </>
      }
      title="Get Codex Theme Docs"
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TechArticle", name: "Get Codex Theme documentation", url: absoluteUrl("/docs"), hasPart: productDocs.map((doc) => ({ "@type": "TechArticle", name: doc.title, url: absoluteUrl(`/docs/${doc.slug}`) })) }} />

      <section className="docs-section" id="quick-start">
        <div className="docs-section-heading">
          <p>Quick start</p>
          <h2>Install a real theme, then prove the result.</h2>
          <span>No account is required to browse or install. Sign in only when you publish or join community actions.</span>
        </div>
        <ol className="docs-quick-start">
          {quickStart.map((step, index) => (
            <li key={step.title}>
              <span className="docs-step-number">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                {"code" in step ? <DocsCodeBlock code={step.code} /> : null}
                {"link" in step ? (
                  <Link className="docs-inline-link" href={step.link.href}>
                    {step.link.label} <ArrowRight aria-hidden="true" size={15} />
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <div className="docs-callout">
          <CheckCircle aria-hidden="true" size={21} weight="fill" />
          <div><strong>Safe by default</strong><p>The CLI never silently restarts an active Codex session. When a restart is required, it stops and asks you to save your work first.</p></div>
        </div>
      </section>

      <section className="docs-section" id="browse">
        <div className="docs-section-heading">
          <p>Documentation map</p>
          <h2>Follow the workflow you are in.</h2>
          <span>Each page is a focused reference with stable anchors, copyable commands, and a direct next step.</span>
        </div>
        <div className="docs-directory">
          {docNavigationGroups.map((group) => (
            <section key={group.label}>
              <h3>{group.label}</h3>
              <div>
                {group.slugs.map((slug) => {
                  const doc = productDocs.find((item) => item.slug === slug);
                  if (!doc) return null;
                  return (
                    <Link href={`/docs/${doc.slug}`} key={doc.slug}>
                      <span><strong>{doc.title}</strong><small>{doc.summary}</small></span>
                      <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </section>
    </DocsShell>
  );
}
