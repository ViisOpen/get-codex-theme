import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { creatorIdentities, themeRequestRateLimits, themeRequests, themeRequestVotes, type ThemeRequest } from "@/db/schema";
import type { CreatorPlatform } from "@/lib/creator-identities";
import { RequestError } from "./http";

export type PublicThemeRequest = Pick<ThemeRequest, "id" | "title" | "brief" | "category" | "status" | "voteCount" | "fulfilledThemeId" | "createdAt" | "claimedAt" | "fulfilledAt"> & {
  claimedBy: null | {
    platform: CreatorPlatform;
    username: string;
    displayName: string;
    profileUrl: string;
    trustLevel: "linked" | "self_asserted" | "system";
  };
};

export async function listThemeRequests(limit = 100): Promise<PublicThemeRequest[]> {
  const rows = await getDb().select({
    id: themeRequests.id,
    title: themeRequests.title,
    brief: themeRequests.brief,
    category: themeRequests.category,
    status: themeRequests.status,
    voteCount: themeRequests.voteCount,
    fulfilledThemeId: themeRequests.fulfilledThemeId,
    createdAt: themeRequests.createdAt,
    claimedAt: themeRequests.claimedAt,
    fulfilledAt: themeRequests.fulfilledAt,
    creatorPlatform: creatorIdentities.platform,
    creatorUsername: creatorIdentities.username,
    creatorDisplayName: creatorIdentities.displayName,
    creatorProfileUrl: creatorIdentities.profileUrl,
    creatorTrustLevel: creatorIdentities.trustLevel,
  }).from(themeRequests)
    .leftJoin(creatorIdentities, eq(themeRequests.claimedCreatorIdentityId, creatorIdentities.id))
    .where(sql`${themeRequests.status} != 'blocked'`)
    .orderBy(desc(themeRequests.voteCount), desc(themeRequests.createdAt))
    .limit(limit);
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    brief: row.brief,
    category: row.category,
    status: row.status,
    voteCount: row.voteCount,
    fulfilledThemeId: row.fulfilledThemeId,
    createdAt: row.createdAt,
    claimedAt: row.claimedAt,
    fulfilledAt: row.fulfilledAt,
    claimedBy: row.creatorPlatform && row.creatorUsername && row.creatorDisplayName && row.creatorProfileUrl && row.creatorTrustLevel
      ? { platform: row.creatorPlatform, username: row.creatorUsername, displayName: row.creatorDisplayName, profileUrl: row.creatorProfileUrl, trustLevel: row.creatorTrustLevel }
      : null,
  }));
}

export async function getPublicThemeRequest(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return (await listThemeRequests(200)).find((request) => request.id === id) ?? null;
}

type RequestAction = "create" | "vote" | "claim";

async function consumeWindow(actorKeyHash: string, action: RequestAction, windowSeconds: number, limit: number, now: number) {
  const resetBefore = now - windowSeconds;
  const [row] = await getDb().insert(themeRequestRateLimits).values({
    actorKeyHash,
    action,
    windowSeconds,
    windowStartedAt: now,
    requestCount: 1,
  }).onConflictDoUpdate({
    target: [themeRequestRateLimits.actorKeyHash, themeRequestRateLimits.action, themeRequestRateLimits.windowSeconds],
    set: {
      windowStartedAt: sql`CASE WHEN ${themeRequestRateLimits.windowStartedAt} <= ${resetBefore} THEN ${now} ELSE ${themeRequestRateLimits.windowStartedAt} END`,
      requestCount: sql`CASE WHEN ${themeRequestRateLimits.windowStartedAt} <= ${resetBefore} THEN 1 ELSE ${themeRequestRateLimits.requestCount} + 1 END`,
      updatedAt: sql`CURRENT_TIMESTAMP`,
    },
  }).returning({ requestCount: themeRequestRateLimits.requestCount, windowStartedAt: themeRequestRateLimits.windowStartedAt });
  if (!row || row.requestCount > limit) {
    const retryAfter = row ? Math.max(1, row.windowStartedAt + windowSeconds - now) : windowSeconds;
    throw new RequestError(429, "request_rate_limited", `Too many community actions. Try again in ${retryAfter} seconds.`);
  }
}

export async function enforceThemeRequestRateLimit(actorKeyHash: string, action: RequestAction) {
  const limits: Record<RequestAction, Array<[number, number]>> = {
    create: [[3600, 3], [86400, 8]],
    vote: [[60, 20], [3600, 120]],
    claim: [[3600, 10], [86400, 30]],
  };
  const now = Math.floor(Date.now() / 1000);
  for (const [seconds, limit] of limits[action]) await consumeWindow(actorKeyHash, action, seconds, limit, now);
}

export async function createThemeRequest(input: {
  actorKeyHash: string;
  title: string;
  brief: string;
  category: ThemeRequest["category"];
}) {
  const [created] = await getDb().insert(themeRequests).values({
    id: crypto.randomUUID(),
    requesterKeyHash: input.actorKeyHash,
    title: input.title,
    brief: input.brief,
    category: input.category,
  }).returning();
  if (!created) throw new RequestError(500, "request_create_failed", "The theme request could not be created.");
  return created;
}

export async function toggleThemeRequestVote(requestId: string, actorKeyHash: string) {
  const [request] = await getDb().select({ id: themeRequests.id, status: themeRequests.status }).from(themeRequests).where(eq(themeRequests.id, requestId)).limit(1);
  if (!request || request.status === "blocked" || request.status === "closed") throw new RequestError(404, "request_not_found", "Theme request not found.");
  const inserted = await getDb().insert(themeRequestVotes).values({ requestId, actorKeyHash }).onConflictDoNothing().returning({ requestId: themeRequestVotes.requestId });
  const voted = inserted.length > 0;
  if (!voted) await getDb().delete(themeRequestVotes).where(and(eq(themeRequestVotes.requestId, requestId), eq(themeRequestVotes.actorKeyHash, actorKeyHash)));
  const [count] = await getDb().select({ value: sql<number>`count(*)` }).from(themeRequestVotes).where(eq(themeRequestVotes.requestId, requestId));
  const voteCount = Number(count?.value ?? 0);
  await getDb().update(themeRequests).set({ voteCount, updatedAt: sql`CURRENT_TIMESTAMP` }).where(eq(themeRequests.id, requestId));
  return { voted, voteCount };
}

export async function claimThemeRequest(requestId: string, creatorIdentityId: string) {
  const [request] = await getDb().select().from(themeRequests).where(eq(themeRequests.id, requestId)).limit(1);
  if (!request || request.status === "blocked" || request.status === "closed" || request.status === "fulfilled") {
    throw new RequestError(404, "request_not_found", "Theme request not found.");
  }
  if (request.claimedCreatorIdentityId && request.claimedCreatorIdentityId !== creatorIdentityId) {
    throw new RequestError(409, "request_already_claimed", "Another creator has already claimed this request.");
  }
  const [claimed] = await getDb().update(themeRequests).set({
    status: "claimed",
    claimedCreatorIdentityId: creatorIdentityId,
    claimedAt: request.claimedAt ?? new Date().toISOString(),
    updatedAt: sql`CURRENT_TIMESTAMP`,
  }).where(and(
    eq(themeRequests.id, requestId),
    sql`${themeRequests.claimedCreatorIdentityId} IS NULL OR ${themeRequests.claimedCreatorIdentityId} = ${creatorIdentityId}`,
  )).returning();
  if (!claimed) throw new RequestError(409, "request_already_claimed", "Another creator has already claimed this request.");
  return claimed;
}

export async function fulfillThemeRequest(requestId: string, creatorIdentityId: string, themeId: string) {
  const [fulfilled] = await getDb().update(themeRequests).set({
    status: "fulfilled",
    fulfilledThemeId: themeId,
    fulfilledAt: new Date().toISOString(),
    updatedAt: sql`CURRENT_TIMESTAMP`,
  }).where(and(
    eq(themeRequests.id, requestId),
    eq(themeRequests.status, "claimed"),
    eq(themeRequests.claimedCreatorIdentityId, creatorIdentityId),
  )).returning({ id: themeRequests.id });
  return Boolean(fulfilled);
}
