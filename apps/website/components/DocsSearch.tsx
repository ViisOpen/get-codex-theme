"use client";

import { ArrowRight, MagnifyingGlass, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

export type DocsSearchEntry = {
  slug: string;
  title: string;
  summary: string;
  headings: string[];
};

export function DocsSearch({
  entries,
  id = "docs-search",
}: {
  entries: DocsSearchEntry[];
  id?: string;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey) &&
        inputRef.current?.getClientRects().length
      ) {
        event.preventDefault();
        inputRef.current.focus();
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    return entries
      .map((entry) => {
        const title = entry.title.toLowerCase();
        const summary = entry.summary.toLowerCase();
        const headings = entry.headings.join(" ").toLowerCase();
        const score = title.includes(normalizedQuery) ? 3 : summary.includes(normalizedQuery) ? 2 : headings.includes(normalizedQuery) ? 1 : 0;
        return { entry, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
      .slice(0, 6)
      .map(({ entry }) => entry);
  }, [entries, normalizedQuery]);

  return (
    <div className="docs-search">
      <MagnifyingGlass aria-hidden="true" className="docs-search-icon" size={17} />
      <label className="docs-visually-hidden" htmlFor={id}>Search documentation</label>
      <input
        autoComplete="off"
        id={id}
        ref={inputRef}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setQuery("");
        }}
        placeholder="Search docs"
        type="search"
        value={query}
      />
      {query ? (
        <button aria-label="Clear documentation search" className="docs-search-clear" onClick={() => setQuery("")} type="button">
          <X aria-hidden="true" size={15} />
        </button>
      ) : <kbd>⌘K</kbd>}
      {normalizedQuery ? (
        <div className="docs-search-results" role="region" aria-label="Documentation search results">
          {results.length ? results.map((entry) => (
            <Link href={`/docs/${entry.slug}`} key={entry.slug} onClick={() => setQuery("")}>
              <span><strong>{entry.title}</strong><small>{entry.summary}</small></span>
              <ArrowRight aria-hidden="true" size={15} />
            </Link>
          )) : <p>No documentation matched “{query.trim()}”.</p>}
        </div>
      ) : null}
    </div>
  );
}
