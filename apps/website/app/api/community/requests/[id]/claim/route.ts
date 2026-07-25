import { env } from "cloudflare:workers";
import { requirePublisher } from "@/lib/auth/server";
import { requireConnectedSocialProfile } from "@/lib/auth/social-profiles";
import { ensureCreatorIdentity } from "@/lib/creator-identities";
import { communityActorKey, requireCommunityWritesEnabled } from "../../../../_lib/community-security";
import { json, readJsonObject, RequestError, toErrorResponse } from "../../../../_lib/http";
import { requireTrustedBrowserMutation, safeOrigin } from "../../../../_lib/security";
import { claimThemeRequest, enforceThemeRequestRateLimit } from "../../../../_lib/theme-requests";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    requireCommunityWritesEnabled(request);
    requireTrustedBrowserMutation(request, safeOrigin(request, env.SITE_URL));
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new RequestError(404, "request_not_found", "Theme request not found.");
    const publisher = await requirePublisher();
    const actorKeyHash = await communityActorKey(publisher.id);
    await enforceThemeRequestRateLimit(actorKeyHash, "claim");
    const payload = await readJsonObject(request, 1_024);
    const platform = payload.platform === "github" || payload.platform === "x" ? payload.platform : null;
    if (!platform) throw new RequestError(400, "invalid_social_platform", "Choose GitHub or X.");
    const profile = await requireConnectedSocialProfile(publisher.id, platform);
    const creator = await ensureCreatorIdentity(publisher.id, profile);
    const claimed = await claimThemeRequest(id, creator.id);
    return json({ request: claimed, creator: { platform: creator.platform, username: creator.username, displayName: creator.displayName } });
  } catch (error) {
    return toErrorResponse(error);
  }
}
