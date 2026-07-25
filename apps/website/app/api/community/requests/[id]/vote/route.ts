import { env } from "cloudflare:workers";
import { requirePublisher } from "@/lib/auth/server";
import { communityActorKey, requireCommunityWritesEnabled } from "../../../../_lib/community-security";
import { json, RequestError, toErrorResponse } from "../../../../_lib/http";
import { requireTrustedBrowserMutation, safeOrigin } from "../../../../_lib/security";
import { enforceThemeRequestRateLimit, toggleThemeRequestVote } from "../../../../_lib/theme-requests";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    requireCommunityWritesEnabled(request);
    requireTrustedBrowserMutation(request, safeOrigin(request, env.SITE_URL));
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new RequestError(404, "request_not_found", "Theme request not found.");
    const publisher = await requirePublisher();
    const actorKeyHash = await communityActorKey(publisher.id);
    await enforceThemeRequestRateLimit(actorKeyHash, "vote");
    return json(await toggleThemeRequestVote(id, actorKeyHash));
  } catch (error) {
    return toErrorResponse(error);
  }
}
