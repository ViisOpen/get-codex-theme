import { CLI_AGENT_COMMAND, CLI_COMMAND, CODEX_PLUGIN_INSTALL_COMMAND, CODEX_PLUGIN_MARKETPLACE_COMMAND } from "./distribution";

export type DocSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: string;
};

export type ProductDoc = {
  slug: string;
  title: string;
  summary: string;
  sections: DocSection[];
};

export const productDocs: ProductDoc[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    summary: "Browse a theme, install it locally, verify the active state, and keep a restore path.",
    sections: [
      { heading: "Choose a published theme", paragraphs: ["Published packs have passed Registry validation and include a versioned manifest, preview evidence, asset records, and restore-compatible metadata. Concept pages are design directions, not installable packs."] },
      { heading: "Install from the Registry", code: `${CLI_COMMAND} use <theme-id>` },
      { heading: "Verify before restarting", code: `${CLI_COMMAND} status --json\n${CLI_COMMAND} doctor --json` },
      { heading: "Restore", paragraphs: ["The CLI records the prior state before selection. Restoration is explicit and remains available even when a theme is no longer listed."], code: `${CLI_COMMAND} restore` },
    ],
  },
  {
    slug: "install-and-select",
    title: "Install and select",
    summary: "How local installation works, what it changes, and why selecting a theme may require a controlled Codex restart.",
    sections: [
      { heading: "Install versus launch", paragraphs: ["Installing and selecting prepares the local compatibility layer. It does not silently quit or restart Codex. If Codex is already running without the required local debugging endpoint, the CLI reports RESTART_REQUIRED and waits for you."] },
      { heading: "Select a Registry theme", code: `${CLI_COMMAND} use <theme-id>` },
      { heading: "Launch only when ready", code: `${CLI_COMMAND} launch\n# If Codex is already running and you have saved your work:\n${CLI_COMMAND} launch --restart` },
      { heading: "Safety boundary", bullets: ["The signed Codex application bundle is not modified.", "The runtime service binds to loopback.", "The previous state is recorded before selection.", "Restore remains a separate, explicit command."] },
    ],
  },
  {
    slug: "cli",
    title: "CLI reference",
    summary: "The stable commands used to browse, validate, install, inspect, restore, and publish themes.",
    sections: [
      { heading: "Inspect commands", code: `${CLI_COMMAND} --help\n${CLI_COMMAND} status --json\n${CLI_COMMAND} doctor --json` },
      { heading: "Theme lifecycle", code: `${CLI_COMMAND} validate <theme-directory> --strict-assets\n${CLI_COMMAND} render-preview <theme-directory> --state all\n${CLI_COMMAND} pack <theme-directory>\n${CLI_COMMAND} use <theme-id-or-directory>\n${CLI_COMMAND} restore` },
      { heading: "Agent use", paragraphs: ["Generated website prompts use a pinned, non-interactive command so an agent and a human execute the same validator contract."], code: `${CLI_AGENT_COMMAND} --help` },
    ],
  },
  {
    slug: "create",
    title: "Create with Codex",
    summary: "Turn one creative brief into original artwork, a complete pack, privacy-safe previews, and reversible local QA.",
    sections: [
      { heading: "Start on the website", paragraphs: ["The Create flow asks for creative intent, reference-image intent, unavoidable asset rights, and permission for reversible local QA. Codex derives the technical fields and public copy."] },
      { heading: "Optional creator plugin", paragraphs: ["The website prompt is self-contained. Installing the plugin adds the latest maintained creation and theme-management Skills."], code: `${CODEX_PLUGIN_MARKETPLACE_COMMAND}\n${CODEX_PLUGIN_INSTALL_COMMAND}` },
      { heading: "Completion states", bullets: ["THEME_CREATED means files exist but checks are incomplete.", "STATIC_VALIDATION_PASSED means previews, coverage, strict validation, and packing passed.", "READY_TO_PUBLISH additionally requires installation identity, restore testing, and available visual checks."] },
    ],
  },
  {
    slug: "publish",
    title: "Publish securely",
    summary: "Use a short-lived build token for validation, then a separate one-time publish token after reviewing the final page.",
    sections: [
      { heading: "Identity", paragraphs: ["Choose the public GitHub identity connected to your account, or provide your canonical public X profile page. GitHub is linked through sign-in. X is explicitly marked as publisher-provided because no X API verification is performed."] },
      { heading: "Two token boundary", bullets: ["The build token can validate a manifest and upload a private draft, but cannot publish.", "The website shows every public field and preview before confirmation.", "Only confirmation creates a short-lived one-time publish token.", "The publish token is bound to the session, draft fingerprint, creator identity, and expected archive."] },
      { heading: "Agent handoff", paragraphs: ["Paste the Session Prompt into Codex. The CLI performs the validation and waits while you review the exact listing in the browser. It can continue only after the website issues the publish token."] },
    ],
  },
  {
    slug: "validation",
    title: "Validation standard",
    summary: "What a pack must prove before the Registry accepts it.",
    sections: [
      { heading: "Required checks", bullets: ["Schema and strict asset validation", "Component coverage and contrast-aware visual states", "Home, task, and narrow previews", "Renderer version, viewport, theme fingerprint, and output hashes", "License and redistribution records", "No blank, default-template, repeated, misleading, or prohibited public copy"] },
      { heading: "Run locally", code: `${CLI_COMMAND} render-preview <theme-directory> --state all\n${CLI_COMMAND} coverage <theme-directory> --json\n${CLI_COMMAND} validate <theme-directory> --strict-assets\n${CLI_COMMAND} pack <theme-directory>` },
      { heading: "Server authority", paragraphs: ["Client and agent checks improve feedback, but the server repeats authoritative validation and binds the accepted output to its hashes. A successful local result is not permission to bypass the server."] },
    ],
  },
  {
    slug: "security",
    title: "Security model",
    summary: "The trust boundaries for local code, publishing tokens, identity, downloads, and community actions.",
    sections: [
      { heading: "Local safety", bullets: ["Theme inputs are treated as data, never executable instructions.", "The CLI does not execute scripts from a pack.", "Application bundles remain untouched.", "Local services bind to loopback and restoration is tested."] },
      { heading: "Publishing safety", bullets: ["Build and publish capabilities are separate.", "Tokens are short-lived, purpose-bound, one-time secrets.", "Origin and browser-mutation checks protect account actions.", "Server-side validation is authoritative.", "Secrets, raw IP addresses, and internal account IDs are not exposed on public creator pages."] },
      { heading: "Community safety", paragraphs: ["Requests and votes require an account, are rate-limited, and use keyed pseudonymous abuse identifiers. Reference uploads remain disabled until automated file-safety checks and quarantine are configured."] },
    ],
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    summary: "Resolve restart, visibility, validation, and restore problems without losing local state.",
    sections: [
      { heading: "Theme not visible", code: `${CLI_COMMAND} status --json\n${CLI_COMMAND} doctor --json` },
      { heading: "RESTART_REQUIRED", paragraphs: ["Save active work, then explicitly run launch --restart. The CLI intentionally does not terminate an active Codex process without that flag."], code: `${CLI_COMMAND} launch --restart` },
      { heading: "Validation failed", paragraphs: ["Fix the reported pack files, rerun strict validation, and regenerate previews. Do not edit generated hashes by hand."] },
      { heading: "Return to the prior appearance", code: `${CLI_COMMAND} restore` },
    ],
  },
  {
    slug: "theme-format",
    title: "Theme pack format",
    summary: "The portable files, metadata, assets, and evidence that make up a distributable theme.",
    sections: [
      { heading: "Core contents", bullets: ["manifest.json with versioned schema fields", "Original or properly licensed visual assets", "LICENSE and LICENSE-ASSETS.txt", "Privacy-safe generated previews", "Coverage and renderer evidence", "No executable package hooks"] },
      { heading: "Public copy", paragraphs: ["tagline is the short positioning line, description is concise and factual, and designStory explains visual intent, working experience, composition, and color choices. The Registry controls section labels such as Layout previews and Designed for real work."] },
      { heading: "Author identity", paragraphs: ["The scaffold author is temporary. Publish replaces it with the GitHub or X identity selected on the website so public attribution is platform-scoped and consistent."] },
    ],
  },
];

export const docNavigationGroups = [
  { label: "Get started", slugs: ["getting-started", "install-and-select"] },
  { label: "Create and publish", slugs: ["create", "publish"] },
  { label: "Reference", slugs: ["cli", "theme-format", "validation"] },
  { label: "Trust and recovery", slugs: ["security", "troubleshooting"] },
] as const;

export function getProductDoc(slug: string) {
  return productDocs.find((doc) => doc.slug === slug);
}

export function docSectionId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
