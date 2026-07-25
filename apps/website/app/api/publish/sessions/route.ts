import { env } from "cloudflare:workers";
import { RequestError, json, readJsonObject, toErrorResponse } from "../../_lib/http";
import { themeAssets } from "../../_lib/assets";
import {
  buildCodexBuildPrompt,
  createPublishSession,
  listPublishSessions,
  publicPublishSession,
} from "../../_lib/publish-sessions";
import { requireTrustedBrowserMutation, safeOrigin } from "../../_lib/security";
import { requirePublisher } from "@/lib/auth/server";
import { requireConnectedSocialProfile } from "@/lib/auth/social-profiles";
import { ensureCreatorIdentity } from "@/lib/creator-identities";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { themeRequests } from "@/db/schema";

export async function GET() {
  try {
    const publisher = await requirePublisher();
    const sessions = await listPublishSessions(publisher.id);
    const expiredQuarantine = sessions.filter((session) => session.status === "expired" && session.archiveKey?.startsWith("quarantine/")).map((session) => session.archiveKey as string);
    if (expiredQuarantine.length) await themeAssets().delete(expiredQuarantine).catch(() => undefined);
    return json({ sessions: sessions.map(publicPublishSession) });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const origin = safeOrigin(request, env.SITE_URL);
    requireTrustedBrowserMutation(request, origin);
    const publisher = await requirePublisher();
    const payload = await readJsonObject(request, 8_192);
    const authorPlatform = typeof payload.authorPlatform === "string" ? payload.authorPlatform : "";
    const authorProfile = await requireConnectedSocialProfile(publisher.id, authorPlatform);
    const creatorIdentity = await ensureCreatorIdentity(publisher.id, authorProfile);
    const rawThemeRequestId = typeof payload.themeRequestId === "string" ? payload.themeRequestId : "";
    let themeRequestId: string | null = null;
    if (rawThemeRequestId) {
      if (!/^[0-9a-f-]{36}$/i.test(rawThemeRequestId)) throw new RequestError(400, "invalid_theme_request", "Choose a valid claimed theme request.");
      const [claimedRequest] = await getDb().select({ id: themeRequests.id }).from(themeRequests).where(and(
        eq(themeRequests.id, rawThemeRequestId),
        eq(themeRequests.status, "claimed"),
        eq(themeRequests.claimedCreatorIdentityId, creatorIdentity.id),
      )).limit(1);
      if (!claimedRequest) throw new RequestError(403, "theme_request_not_claimed", "This request is not claimed by the selected creator identity.");
      themeRequestId = claimedRequest.id;
    }
    const idempotencyKey = request.headers.get("idempotency-key");
    if (idempotencyKey && !/^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey)) {
      throw new RequestError(400, "invalid_idempotency_key", "The idempotency key must be 16 to 128 URL-safe characters.");
    }
    const { session, code } = await createPublishSession(publisher, {
      category: "aesthetic",
      authorPlatform: authorProfile.platform,
      authorUrl: authorProfile.url,
      authorProfilesJson: JSON.stringify([authorProfile]),
      creatorIdentityId: creatorIdentity.id,
      themeRequestId,
      idempotencyKey,
    });
    return json({
      session: publicPublishSession(session),
      capability: "build",
      capabilityCode: code,
      prompt: buildCodexBuildPrompt(origin, code, session.buildTokenExpiresAt, [authorProfile]),
    }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
