import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { creatorIdentities, themeDownloadDaily, themeLikes } from "@/db/schema";
import { creatorPath, creatorTrustLabel, creatorUsernameKey, type CreatorPlatform } from "./creator-identities";
import { safeListGalleryThemes } from "./theme-gallery.server";
import type { GalleryTheme } from "./theme-gallery";

export const CREATOR_SORT_IDS = ["featured", "published", "liked", "downloaded", "rising", "new"] as const;
export type CreatorSort = (typeof CREATOR_SORT_IDS)[number];

export type CreatorSummary = {
  platform: CreatorPlatform;
  username: string;
  usernameNormalized: string;
  displayName: string;
  profileUrl: string;
  href: string;
  trustLabel: string;
  themeCount: number;
  likeCount: number;
  downloadCount: number;
  recentLikeCount: number;
  recentDownloadCount: number;
  risingScore: number;
  latestPublishedAt: string | null;
  firstParty: boolean;
  themes: GalleryTheme[];
};

type Engagement = { downloads: number; recentDownloads: number; recentLikes: number };

async function engagementByTheme(themeIds: string[]) {
  const empty = new Map<string, Engagement>();
  if (!themeIds.length) return empty;
  try {
    const db = getDb();
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const [downloads, recentLikes] = await Promise.all([
      db.select({
        themeId: themeDownloadDaily.themeId,
        downloads: sql<number>`sum(${themeDownloadDaily.downloadCount})`,
        recentDownloads: sql<number>`sum(case when ${themeDownloadDaily.day} >= ${since} then ${themeDownloadDaily.downloadCount} else 0 end)`,
      }).from(themeDownloadDaily).where(inArray(themeDownloadDaily.themeId, themeIds)).groupBy(themeDownloadDaily.themeId),
      db.select({
        themeId: themeLikes.themeId,
        recentLikes: sql<number>`count(*)`,
      }).from(themeLikes).where(and(
        inArray(themeLikes.themeId, themeIds),
        sql`${themeLikes.createdAt} >= datetime('now', '-30 days')`,
      )).groupBy(themeLikes.themeId),
    ]);
    const result = new Map<string, Engagement>();
    for (const row of downloads) {
      result.set(row.themeId, {
        downloads: Number(row.downloads ?? 0),
        recentDownloads: Number(row.recentDownloads ?? 0),
        recentLikes: 0,
      });
    }
    for (const row of recentLikes) {
      const current = result.get(row.themeId) ?? { downloads: 0, recentDownloads: 0, recentLikes: 0 };
      current.recentLikes = Number(row.recentLikes ?? 0);
      result.set(row.themeId, current);
    }
    return result;
  } catch (error) {
    console.error(JSON.stringify({
      level: "warn",
      message: "Community engagement query failed",
      error: error instanceof Error ? error.message : String(error),
    }));
    return empty;
  }
}

function compareLatest(left: CreatorSummary, right: CreatorSummary) {
  return (Date.parse(right.latestPublishedAt ?? "") || 0) - (Date.parse(left.latestPublishedAt ?? "") || 0);
}

export async function listCreatorSummaries(sort: CreatorSort = "featured") {
  const themes = await safeListGalleryThemes();
  const engagement = await engagementByTheme(themes.map((theme) => theme.slug));
  const creators = new Map<string, CreatorSummary>();
  for (const theme of themes) {
    for (const author of theme.authors) {
      const platform = author.platform as CreatorPlatform;
      const usernameNormalized = creatorUsernameKey(author.username);
      const key = `${platform}:${usernameNormalized}`;
      const current = creators.get(key) ?? {
        platform,
        username: author.username,
        usernameNormalized,
        displayName: author.displayName,
        profileUrl: author.url,
        href: creatorPath(platform, usernameNormalized),
        trustLabel: creatorTrustLabel(platform),
        themeCount: 0,
        likeCount: 0,
        downloadCount: 0,
        recentLikeCount: 0,
        recentDownloadCount: 0,
        risingScore: 0,
        latestPublishedAt: null,
        firstParty: true,
        themes: [],
      };
      const themeEngagement = engagement.get(theme.slug) ?? { downloads: 0, recentDownloads: 0, recentLikes: 0 };
      current.themes.push(theme);
      current.themeCount += 1;
      current.likeCount += theme.likeCount;
      current.downloadCount += themeEngagement.downloads;
      current.recentLikeCount += themeEngagement.recentLikes;
      current.recentDownloadCount += themeEngagement.recentDownloads;
      current.risingScore = current.recentDownloadCount + current.recentLikeCount * 3;
      current.firstParty = current.firstParty && theme.source === "first-party";
      if ((Date.parse(theme.publishedAt ?? "") || 0) > (Date.parse(current.latestPublishedAt ?? "") || 0)) {
        current.latestPublishedAt = theme.publishedAt ?? null;
      }
      creators.set(key, current);
    }
  }

  const values = [...creators.values()];
  values.sort((left, right) => {
    if (sort === "published") return right.themeCount - left.themeCount || compareLatest(left, right);
    if (sort === "liked") return right.likeCount - left.likeCount || compareLatest(left, right);
    if (sort === "downloaded") return right.downloadCount - left.downloadCount || compareLatest(left, right);
    if (sort === "rising") return right.risingScore - left.risingScore || compareLatest(left, right);
    if (sort === "new") return compareLatest(left, right);
    if (left.firstParty !== right.firstParty) return Number(left.firstParty) - Number(right.firstParty);
    return right.risingScore - left.risingScore || right.likeCount - left.likeCount || compareLatest(left, right);
  });
  return values;
}

export async function getCreatorSummary(platform: string, username: string) {
  if (platform !== "github" && platform !== "x") return null;
  const normalized = creatorUsernameKey(username);
  return (await listCreatorSummaries("featured")).find(
    (creator) => creator.platform === platform && creator.usernameNormalized === normalized,
  ) ?? null;
}

export async function creatorIdentityRecord(platform: CreatorPlatform, username: string) {
  try {
    const [record] = await getDb().select().from(creatorIdentities).where(and(
      eq(creatorIdentities.platform, platform),
      eq(creatorIdentities.usernameNormalized, creatorUsernameKey(username)),
      eq(creatorIdentities.status, "active"),
    )).limit(1);
    return record ?? null;
  } catch {
    return null;
  }
}
