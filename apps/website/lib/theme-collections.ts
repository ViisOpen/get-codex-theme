import { safeListGalleryThemes } from "./theme-gallery.server";
import type { GalleryTheme } from "./theme-gallery";

export type ThemeCollection = {
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  tags: string[];
  select: (theme: GalleryTheme) => boolean;
};

export const themeCollections: ThemeCollection[] = [
  {
    slug: "dark-workspaces",
    name: "Dark workspaces",
    eyebrow: "Low-glare collection",
    description: "Validated dark themes with controlled contrast for long sessions, terminals, diffs, and active-task surfaces.",
    tags: ["Dark", "Low glare", "Focused"],
    select: (theme) => theme.mode === "dark",
  },
  {
    slug: "light-workspaces",
    name: "Light workspaces",
    eyebrow: "Daylight collection",
    description: "Readable light themes with distinct surfaces and enough contrast to stay useful outside a hero screenshot.",
    tags: ["Light", "Daylight", "Readable"],
    select: (theme) => theme.mode === "light",
  },
  {
    slug: "character-companions",
    name: "Character companions",
    eyebrow: "Personality collection",
    description: "Themes that use an original mascot or character direction while protecting the central reading field.",
    tags: ["Characters", "Mascots", "Original"],
    select: (theme) => theme.category === "characters" || theme.tags.some((tag) => /character|mascot|creature/i.test(tag)),
  },
  {
    slug: "brand-inspired",
    name: "Brand-inspired systems",
    eyebrow: "Identity collection",
    description: "Unofficial visual systems that translate broad brand cues into original, readable workspace compositions.",
    tags: ["Brand-inspired", "Original artwork", "Unofficial"],
    select: (theme) => theme.category === "brands",
  },
  {
    slug: "complete-coverage",
    name: "Complete component coverage",
    eyebrow: "Validation collection",
    description: "Packs that cover the full supported component contract instead of styling only the home screen.",
    tags: ["Complete", "Validated", "Real work"],
    select: (theme) => theme.coverage.profile === "complete",
  },
  {
    slug: "community-releases",
    name: "Community releases",
    eyebrow: "Creator collection",
    description: "Automatically validated themes published under a selected public GitHub or X contributor identity.",
    tags: ["Community", "Attributed", "Validated"],
    select: (theme) => theme.source === "community",
  },
];

export function getThemeCollection(slug: string) {
  return themeCollections.find((collection) => collection.slug === slug) ?? null;
}

export async function listCollectionThemes(collection: ThemeCollection) {
  return (await safeListGalleryThemes()).filter(collection.select);
}
