import { lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { themeDownloadDaily, themeDownloadDedup } from "@/db/schema";
import { downloadActorKey } from "./community-security";

export async function recordThemeDownload(request: Request, themeId: string, version: string) {
  const actorKeyHash = await downloadActorKey(request);
  if (!actorKeyHash) return false;
  const now = Math.floor(Date.now() / 1000);
  const day = new Date().toISOString().slice(0, 10);
  const db = getDb();
  const inserted = await db.insert(themeDownloadDedup).values({
    themeId,
    version,
    day,
    actorKeyHash,
    expiresAt: now + 2 * 24 * 60 * 60,
  }).onConflictDoNothing().returning({ actorKeyHash: themeDownloadDedup.actorKeyHash });

  if (!inserted.length) return false;
  await db.insert(themeDownloadDaily).values({
    themeId,
    version,
    day,
    downloadCount: 1,
  }).onConflictDoUpdate({
    target: [themeDownloadDaily.themeId, themeDownloadDaily.version, themeDownloadDaily.day],
    set: {
      downloadCount: sql`${themeDownloadDaily.downloadCount} + 1`,
      updatedAt: sql`CURRENT_TIMESTAMP`,
    },
  });
  await db.delete(themeDownloadDedup).where(lt(themeDownloadDedup.expiresAt, now));
  return true;
}
