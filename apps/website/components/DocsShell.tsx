import { ArrowRight, BookOpen, GithubLogo, List, ShieldCheck } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import { CLI_RELEASE } from "@/lib/distribution";
import { docNavigationGroups, productDocs } from "@/lib/docs";
import { site } from "@/lib/site";
import { DocsSearch, type DocsSearchEntry } from "./DocsSearch";
import { SiteHeader } from "./SiteHeader";

type DocsShellProps = {
  activeSlug?: string;
  children: ReactNode;
  description: string;
  eyebrow?: string;
  headerActions?: ReactNode;
  title: string;
  toc?: Array<{ href: string; label: string }>;
};

const searchEntries: DocsSearchEntry[] = productDocs.map((doc) => ({
  slug: doc.slug,
  title: doc.title,
  summary: doc.summary,
  headings: doc.sections.map((section) => section.heading),
}));

function DocsNavigation({ activeSlug }: { activeSlug?: string }) {
  return (
    <nav aria-label="Documentation">
      <Link aria-current={!activeSlug ? "page" : undefined} className={!activeSlug ? "is-active" : ""} href="/docs">
        <BookOpen aria-hidden="true" size={16} />
        Overview
      </Link>
      {docNavigationGroups.map((group) => (
        <div className="docs-nav-group" key={group.label}>
          <p>{group.label}</p>
          {group.slugs.map((slug) => {
            const doc = productDocs.find((item) => item.slug === slug);
            if (!doc) return null;
            const active = activeSlug === doc.slug;
            return (
              <Link aria-current={active ? "page" : undefined} className={active ? "is-active" : ""} href={`/docs/${doc.slug}`} key={doc.slug}>
                {doc.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function DocsShell({
  activeSlug,
  children,
  description,
  eyebrow = `Documentation · ${CLI_RELEASE}`,
  headerActions,
  title,
  toc = [],
}: DocsShellProps) {
  return (
    <div className="docs-shell">
      <SiteHeader />
      <div className="docs-mobile-tools">
        <details>
          <summary><List aria-hidden="true" size={18} /> Browse docs</summary>
          <div className="docs-mobile-navigation"><DocsNavigation activeSlug={activeSlug} /></div>
        </details>
        <DocsSearch entries={searchEntries} id="docs-search-mobile" />
      </div>
      <div className={`docs-layout ${toc.length ? "" : "docs-layout--without-toc"}`}>
        <aside className="docs-sidebar"><DocsNavigation activeSlug={activeSlug} /></aside>
        <main className="docs-main">
          <div className="docs-main-search"><DocsSearch entries={searchEntries} id="docs-search-desktop" /></div>
          <header className="docs-page-header">
            {activeSlug ? (
              <nav aria-label="Breadcrumb">
                <Link href="/docs">Docs</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{title}</span>
              </nav>
            ) : null}
            <p className="docs-eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p className="docs-description">{description}</p>
            {headerActions ? <div className="docs-header-actions">{headerActions}</div> : null}
          </header>
          {children}
          <footer className="docs-footer">
            <div><ShieldCheck aria-hidden="true" size={18} /><span>Validated, reversible theme tooling.</span></div>
            <div>
              <Link href="/docs/security">Security</Link>
              <a href={site.github} rel="noreferrer" target="_blank"><GithubLogo aria-hidden="true" size={16} /> Repository</a>
            </div>
          </footer>
        </main>
        {toc.length ? (
          <aside className="docs-toc">
            <nav aria-label="On this page">
              <p>On this page</p>
              {toc.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
              <a className="docs-toc-github" href={site.github} rel="noreferrer" target="_blank">
                Open repository <ArrowRight aria-hidden="true" size={14} />
              </a>
            </nav>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
