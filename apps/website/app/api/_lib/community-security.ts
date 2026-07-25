import { env } from "cloudflare:workers";
import { isLocalRequest } from "./security";
import { RequestError } from "./http";

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmacHex(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(signature));
}

function purposeSecret(configured: string | undefined, localFallback: string, unavailableCode: string) {
  if (configured && configured.length >= 32) return configured;
  if (env.ENVIRONMENT === "production") {
    throw new RequestError(503, unavailableCode, "This community action is temporarily unavailable.");
  }
  return localFallback;
}

export function requireCommunityWritesEnabled(request: Request) {
  if (!isLocalRequest(request) && env.ENVIRONMENT === "production" && String(env.COMMUNITY_WRITES_ENABLED) !== "true") {
    throw new RequestError(503, "community_writes_disabled", "Community submissions are not open yet.");
  }
}

export async function communityActorKey(publisherId: string) {
  const secret = purposeSecret(
    env.COMMUNITY_HASH_SECRET,
    "local-development-community-secret-not-for-production",
    "community_unavailable",
  );
  return hmacHex(secret, `publisher:${publisherId}`);
}

export async function downloadActorKey(request: Request) {
  const secret = purposeSecret(
    env.DOWNLOAD_HASH_SECRET,
    "local-development-download-secret-not-for-production",
    "download_metrics_unavailable",
  );
  let address = request.headers.get("cf-connecting-ip")?.trim();
  const hostname = new URL(request.url).hostname;
  if (!address && (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1")) {
    address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  }
  if (!address) return null;
  return hmacHex(secret, `download:${address}`);
}

export function normalizeCommunityText(value: unknown, field: string, minLength: number, maxLength: number) {
  if (typeof value !== "string") {
    throw new RequestError(400, `invalid_${field}`, `Enter a valid ${field}.`);
  }
  const normalized = value.normalize("NFKC").replace(/\r\n?/g, "\n").trim();
  if (normalized.length < minLength || normalized.length > maxLength) {
    throw new RequestError(400, `invalid_${field}`, `${field} must be ${minLength} to ${maxLength} characters.`);
  }
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(normalized)) {
    throw new RequestError(400, `invalid_${field}`, `${field} contains unsupported control characters.`);
  }
  if (/(?:https?:\/\/|www\.|(?:^|\s)[^\s@]+@[^\s@]+\.[^\s@]+)/iu.test(normalized)) {
    throw new RequestError(400, `links_not_allowed`, "Links and email addresses are not allowed in public requests.");
  }
  if (/(.)\1{14,}/u.test(normalized)) {
    throw new RequestError(400, `repeated_content`, "Remove repeated characters before submitting.");
  }
  return normalized;
}
