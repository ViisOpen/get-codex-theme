"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

export function DocsCodeBlock({ code, label = "Terminal" }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 1_800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="docs-code-block">
      <div className="docs-code-header">
        <span>{label}</span>
        <button aria-label={copied ? "Command copied" : "Copy command"} onClick={() => void copyCode()} type="button">
          {copied ? <Check aria-hidden="true" size={15} weight="bold" /> : <Copy aria-hidden="true" size={15} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre tabIndex={0}><code>{code}</code></pre>
      <span aria-live="polite" className="docs-visually-hidden">{copied ? "Command copied to clipboard." : ""}</span>
    </div>
  );
}
