"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthModalTrigger } from "./AuthModal";
import { usePublisherSession } from "./usePublisherSession";

const categories = ["characters", "brands", "gaming", "culture", "aesthetic"] as const;
type ApiError = { error?: { message?: string } };
type PublicThemeRequest = {
  id: string;
  title: string;
  brief: string;
  category: (typeof categories)[number];
  status: "open" | "claimed" | "fulfilled" | "closed" | "blocked";
  voteCount: number;
  fulfilledThemeId: string | null;
  createdAt: string;
  claimedBy: null | {
    platform: "github" | "x";
    username: string;
    displayName: string;
    profileUrl: string;
    trustLevel: "linked" | "self_asserted" | "system";
  };
};

async function mutate(url: string, body?: Record<string, unknown>) {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const data = await response.json() as ApiError & Record<string, unknown>;
  if (!response.ok) throw new Error(data.error?.message || "The request could not be completed.");
  return data;
}

export function RequestBoard({ initialRequests }: { initialRequests: PublicThemeRequest[] }) {
  const session = usePublisherSession();
  const [requests, setRequests] = useState(initialRequests);
  const [title, setTitle] = useState("");
  const [brief, setBrief] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("aesthetic");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function refresh() {
    const response = await fetch("/api/community/requests", { cache: "no-store" });
    const data = await response.json() as { requests?: PublicThemeRequest[] };
    if (response.ok && data.requests) setRequests(data.requests);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("create");
    setMessage("");
    try {
      await mutate("/api/community/requests", { title, brief, category });
      setTitle("");
      setBrief("");
      setMessage("Request published.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The request could not be created.");
    } finally {
      setBusy("");
    }
  }

  async function vote(id: string) {
    setBusy(`vote:${id}`);
    setMessage("");
    try {
      await mutate(`/api/community/requests/${encodeURIComponent(id)}/vote`);
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The vote could not be saved.");
    } finally {
      setBusy("");
    }
  }

  async function claim(id: string, platform: "github" | "x") {
    setBusy(`claim:${id}`);
    setMessage("");
    try {
      await mutate(`/api/community/requests/${encodeURIComponent(id)}/claim`, { platform });
      setMessage("Request claimed. Its brief is ready to load into Create.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The request could not be claimed.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[.72fr_1.28fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-7">
          <p className="text-xs uppercase tracking-[0.18em] text-[#a99cff]">Request a direction</p>
          <h2 className="mt-4 [font-family:var(--font-heading)] text-4xl">Describe what is missing.</h2>
          <p className="mt-4 leading-7 text-white/55">Keep it original and describe the desired working experience. Links and contact details are not accepted.</p>
          {session.isPending ? <p className="mt-7 text-sm text-white/48">Checking your account…</p> : session.user ? (
            <form className="mt-7 grid gap-4" onSubmit={submit}>
              <label className="grid gap-2 text-sm text-white/65">Title<input className="rounded-xl border border-white/12 bg-black/25 px-4 py-3 text-white outline-none focus:border-[#a99cff]" maxLength={90} minLength={8} onChange={(event) => setTitle(event.target.value)} required value={title} /></label>
              <label className="grid gap-2 text-sm text-white/65">Creative brief<textarea className="rounded-xl border border-white/12 bg-black/25 px-4 py-3 text-white outline-none focus:border-[#a99cff]" maxLength={800} minLength={40} onChange={(event) => setBrief(event.target.value)} required rows={7} value={brief} /></label>
              <label className="grid gap-2 text-sm text-white/65">Category<select className="rounded-xl border border-white/12 bg-[#111218] px-4 py-3 text-white" onChange={(event) => setCategory(event.target.value as typeof category)} value={category}>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <button className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-black disabled:opacity-50" disabled={busy === "create"} type="submit">{busy === "create" ? "Publishing…" : "Publish request"}</button>
            </form>
          ) : <AuthModalTrigger className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-black" returnTo="/requests">Sign in to request</AuthModalTrigger>}
          <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-4"><strong className="text-sm">Reference images</strong><p className="mt-2 text-xs leading-5 text-white/45">Upload is intentionally unavailable until quarantine, file decoding, and automated content-safety checks are enabled.</p></div>
        </div>
      </aside>
      <section>
        {message ? <p className="mb-5 rounded-2xl border border-white/12 bg-white/[0.05] p-4 text-sm text-white/70" role="status">{message}</p> : null}
        <div className="grid gap-4">
          {requests.length ? requests.map((item) => (
            <article className="rounded-3xl border border-white/10 bg-white/[0.035] p-7" key={item.id}>
              <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-2"><span className="rounded-full border border-white/12 px-3 py-1 text-xs capitalize text-white/55">{item.category}</span><span className="rounded-full border border-white/12 px-3 py-1 text-xs capitalize text-white/55">{item.status}</span></div><span className="text-xs text-white/42">{new Date(item.createdAt).toLocaleDateString()}</span></div>
              <h2 className="mt-6 [font-family:var(--font-heading)] text-4xl">{item.title}</h2>
              <p className="mt-4 whitespace-pre-line leading-7 text-white/58">{item.brief}</p>
              {item.claimedBy ? <p className="mt-5 text-sm text-white/52">Claimed by <a className="text-[#b8adff]" href={item.claimedBy.profileUrl} rel="noreferrer" target="_blank">{item.claimedBy.displayName}</a> · {item.claimedBy.platform === "github" ? "linked GitHub" : "publisher-provided X"}</p> : null}
              <div className="mt-7 flex flex-wrap items-center gap-2">
                {session.user ? <button className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/65 hover:border-white/30 hover:text-white disabled:opacity-45" disabled={busy === `vote:${item.id}`} onClick={() => void vote(item.id)} type="button">▲ {item.voteCount}</button> : <AuthModalTrigger className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/65" returnTo="/requests">Sign in to vote · {item.voteCount}</AuthModalTrigger>}
                {item.status === "open" && session.user ? <><button className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/65 hover:border-white/30 hover:text-white disabled:opacity-45" disabled={busy === `claim:${item.id}`} onClick={() => void claim(item.id, "github")} type="button">Claim with GitHub</button><button className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/65 hover:border-white/30 hover:text-white disabled:opacity-45" disabled={busy === `claim:${item.id}`} onClick={() => void claim(item.id, "x")} type="button">Claim with X</button></> : null}
                {item.status === "claimed" ? <Link className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black" href={`/create?request=${encodeURIComponent(item.id)}`}>Build this request →</Link> : null}
                {item.fulfilledThemeId ? <Link className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black" href={`/themes/${encodeURIComponent(item.fulfilledThemeId)}`}>View published theme →</Link> : null}
              </div>
            </article>
          )) : <div className="rounded-3xl border border-dashed border-white/15 p-12 text-center"><h2 className="[font-family:var(--font-heading)] text-4xl">No requests yet.</h2><p className="mt-4 text-white/52">The first useful direction can start here.</p></div>}
        </div>
      </section>
    </div>
  );
}
