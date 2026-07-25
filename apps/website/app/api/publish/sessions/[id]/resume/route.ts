import { env } from "cloudflare:workers";
import { themeAssets } from "../../../../_lib/assets";
import { RequestError, json, readJsonObject, toErrorResponse } from "../../../../_lib/http";
import {
  buildCodexBuildPrompt,
  publicPublishSession,
  publishSessionAuthorProfiles,
  resumePublishSession,
} from "../../../../_lib/publish-sessions";
import { requireTrustedBrowserMutation, safeOrigin } from "../../../../_lib/security";
import { requirePublisher } from "@/lib/auth/server";
import { requestedThemeIdentity } from "@/lib/theme-identity";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const origin = safeOrigin(request, env.SITE_URL);
    requireTrustedBrowserMutation(request, origin);
    const publisher = await requirePublisher();
    const { id } = await context.params;
    const edit = new URL(request.url).searchParams.get("mode") === "edit";
    const payload = edit && request.headers.get("content-type")?.includes("application/json") ? await readJsonObject(request, 2_048) : {};
    let requestedIdentity = null;
    if (payload.themeName !== undefined) {
      if (typeof payload.themeName !== "string") throw new RequestError(400, "invalid_theme_name", "Theme name must be text.");
      try { requestedIdentity = requestedThemeIdentity(payload.themeName); }
      catch (cause) { throw new RequestError(400, "invalid_theme_name", cause instanceof Error ? cause.message : "Theme name is invalid."); }
    }
    const { session, code, discardedDraftKeys, discardedArchiveKey, repairContext } = await resumePublishSession(id, publisher.id, { edit });
    const discardedAssets = [...discardedDraftKeys, ...(discardedArchiveKey ? [discardedArchiveKey] : [])];
    if (discardedAssets.length) await themeAssets().delete(discardedAssets).catch(() => undefined);
    return json({
      session: publicPublishSession(session),
      ...(code ? {
        capability: "build" as const,
        capabilityCode: code,
        prompt: buildCodexBuildPrompt(origin, code, session.buildTokenExpiresAt, publishSessionAuthorProfiles(session), repairContext, requestedIdentity),
      } : {}),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
