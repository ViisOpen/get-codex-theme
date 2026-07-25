import { env } from "cloudflare:workers";
import { THEME_CATEGORY_IDS, type ThemeRequest } from "@/db/schema";
import { requirePublisher } from "@/lib/auth/server";
import { communityActorKey, normalizeCommunityText, requireCommunityWritesEnabled } from "../../_lib/community-security";
import { json, readJsonObject, RequestError, toErrorResponse } from "../../_lib/http";
import { requireTrustedBrowserMutation, safeOrigin } from "../../_lib/security";
import { createThemeRequest, enforceThemeRequestRateLimit, listThemeRequests } from "../../_lib/theme-requests";

export async function GET() {
  try {
    return json({ requests: await listThemeRequests() }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    requireCommunityWritesEnabled(request);
    requireTrustedBrowserMutation(request, safeOrigin(request, env.SITE_URL));
    const publisher = await requirePublisher();
    const actorKeyHash = await communityActorKey(publisher.id);
    await enforceThemeRequestRateLimit(actorKeyHash, "create");
    const payload = await readJsonObject(request, 8_192);
    const title = normalizeCommunityText(payload.title, "title", 8, 90);
    const brief = normalizeCommunityText(payload.brief, "brief", 40, 800);
    const category = typeof payload.category === "string" && THEME_CATEGORY_IDS.includes(payload.category as ThemeRequest["category"]) ? payload.category as ThemeRequest["category"] : null;
    if (!category) throw new RequestError(400, "invalid_category", "Choose a valid theme category.");
    const created = await createThemeRequest({ actorKeyHash, title, brief, category });
    return json({ request: created }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
