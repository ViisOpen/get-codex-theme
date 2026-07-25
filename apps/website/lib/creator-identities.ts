import { and, eq, sql } from "drizzle-orm";
import { RequestError } from "@/app/api/_lib/http";
import { getDb } from "@/db";
import { creatorIdentities, type CreatorIdentity } from "@/db/schema";
import type { ConnectedSocialProfile } from "./auth/social-profiles";

export type CreatorPlatform = "github" | "x";

export function creatorUsernameKey(username: string) {
  return username.normalize("NFKC").toLowerCase();
}

export function creatorPath(platform: CreatorPlatform, username: string) {
  return `/creators/${platform}/${encodeURIComponent(creatorUsernameKey(username))}`;
}

export function creatorTrustLabel(platform: CreatorPlatform) {
  return platform === "github" ? "Connected GitHub profile" : "Publisher-provided X profile";
}

export async function ensureCreatorIdentity(
  publisherId: string,
  profile: ConnectedSocialProfile,
): Promise<CreatorIdentity> {
  const db = getDb();
  const usernameNormalized = creatorUsernameKey(profile.username);
  const existing = await db.select().from(creatorIdentities).where(and(
    eq(creatorIdentities.platform, profile.platform),
    eq(creatorIdentities.usernameNormalized, usernameNormalized),
  )).limit(1);

  if (existing[0]) {
    if (existing[0].publisherId && existing[0].publisherId !== publisherId) {
      throw new RequestError(
        409,
        "creator_identity_claimed",
        `That ${profile.platform === "x" ? "X" : "GitHub"} profile is already associated with another publisher. Use the private report form if this is an impersonation or ownership issue.`,
      );
    }
    if (existing[0].status !== "active") {
      throw new RequestError(409, "creator_identity_unavailable", "That public creator identity is not available for publishing.");
    }
    const [updated] = await db.update(creatorIdentities).set({
      publisherId,
      username: profile.username,
      displayName: profile.displayName,
      profileUrl: profile.url,
      trustLevel: profile.platform === "github" ? "linked" : "self_asserted",
      updatedAt: sql`CURRENT_TIMESTAMP`,
    }).where(eq(creatorIdentities.id, existing[0].id)).returning();
    return updated ?? existing[0];
  }

  await db.insert(creatorIdentities).values({
    id: crypto.randomUUID(),
    publisherId,
    platform: profile.platform,
    username: profile.username,
    usernameNormalized,
    displayName: profile.displayName,
    profileUrl: profile.url,
    trustLevel: profile.platform === "github" ? "linked" : "self_asserted",
    status: "active",
  }).onConflictDoNothing();

  const [created] = await db.select().from(creatorIdentities).where(and(
    eq(creatorIdentities.platform, profile.platform),
    eq(creatorIdentities.usernameNormalized, usernameNormalized),
  )).limit(1);
  if (!created || (created.publisherId && created.publisherId !== publisherId) || created.status !== "active") {
    throw new RequestError(409, "creator_identity_claimed", "That public creator identity is already associated with another publisher.");
  }
  return created;
}

export async function listPublisherCreatorIdentities(publisherId: string) {
  return getDb().select().from(creatorIdentities)
    .where(and(eq(creatorIdentities.publisherId, publisherId), eq(creatorIdentities.status, "active")));
}
