import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const THEME_CATEGORY_IDS = ["characters", "brands", "gaming", "culture", "aesthetic"] as const;
export const CONTENT_REPORT_KIND_IDS = ["copyright", "privacy", "abuse", "other"] as const;
export const PUBLISH_SESSION_STATUS_IDS = ["created", "build_created", "draft_ready", "author_confirmed", "publish_token_issued", "preflight_passed", "uploaded", "validating", "published", "failed", "expired", "revoked"] as const;
export const PUBLISH_RISK_LEVEL_IDS = ["low", "blocked"] as const;
export const CREATOR_IDENTITY_STATUS_IDS = ["active", "contested", "suspended"] as const;
export const CREATOR_IDENTITY_TRUST_IDS = ["linked", "self_asserted", "system"] as const;
export const THEME_REQUEST_STATUS_IDS = ["open", "claimed", "fulfilled", "closed", "blocked"] as const;

export const creatorIdentities = sqliteTable(
  "creator_identities",
  {
    id: text("id").primaryKey(),
    publisherId: text("publisher_id"),
    platform: text("platform", { enum: ["github", "x"] }).notNull(),
    username: text("username").notNull(),
    usernameNormalized: text("username_normalized").notNull(),
    displayName: text("display_name").notNull(),
    profileUrl: text("profile_url").notNull(),
    trustLevel: text("trust_level", { enum: CREATOR_IDENTITY_TRUST_IDS }).notNull(),
    status: text("status", { enum: CREATOR_IDENTITY_STATUS_IDS }).notNull().default("active"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("creator_identities_platform_username_unique").on(table.platform, table.usernameNormalized),
    index("creator_identities_publisher_idx").on(table.publisherId),
    index("creator_identities_status_created_idx").on(table.status, table.createdAt),
  ],
);

export const creatorIdentityAliases = sqliteTable(
  "creator_identity_aliases",
  {
    platform: text("platform", { enum: ["github", "x"] }).notNull(),
    usernameNormalized: text("username_normalized").notNull(),
    creatorIdentityId: text("creator_identity_id").notNull().references(() => creatorIdentities.id, { onDelete: "cascade" }),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.platform, table.usernameNormalized] }),
    index("creator_identity_aliases_identity_idx").on(table.creatorIdentityId),
  ],
);

export const themeSubmissions = sqliteTable(
  "theme_submissions",
  {
    id: text("id").primaryKey(),
    publisherId: text("publisher_id").notNull(),
    publisherEmail: text("publisher_email").notNull(),
    themeId: text("theme_id").notNull(),
    version: text("version").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    tagline: text("tagline"),
    designStory: text("design_story"),
    author: text("author").notNull(),
    authorPlatform: text("author_platform", { enum: ["github", "x"] }).notNull().default("github"),
    authorUrl: text("author_url").notNull().default("https://github.com/ViisOpen"),
    authorProfilesJson: text("author_profiles_json").notNull().default("[]"),
    creatorIdentityId: text("creator_identity_id").references(() => creatorIdentities.id),
    category: text("category", { enum: THEME_CATEGORY_IDS }).notNull().default("aesthetic"),
    mode: text("mode", { enum: ["dark", "light"] }).notNull(),
    license: text("license").notNull(),
    status: text("status", { enum: ["published", "failed", "removed"] })
      .notNull()
      .default("published"),
    archiveKey: text("archive_key").notNull(),
    archiveSha256: text("archive_sha256").notNull(),
    archiveBytes: integer("archive_bytes").notNull(),
    manifestJson: text("manifest_json").notNull(),
    validationJson: text("validation_json").notNull(),
    galleryAssetsJson: text("gallery_assets_json").notNull().default("{}"),
    decisionNotes: text("review_notes"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    processedAt: text("reviewed_at"),
    publishedAt: text("published_at"),
  },
  (table) => [
    uniqueIndex("theme_submissions_theme_version_unique").on(table.themeId, table.version),
    index("theme_submissions_publisher_created_idx").on(table.publisherId, table.createdAt),
    index("theme_submissions_status_created_idx").on(table.status, table.createdAt),
    index("theme_submissions_theme_status_idx").on(table.themeId, table.status),
    index("theme_submissions_creator_status_idx").on(table.creatorIdentityId, table.status),
  ],
);

export const themeNamespaces = sqliteTable(
  "theme_namespaces",
  {
    themeId: text("theme_id").primaryKey(),
    publisherId: text("publisher_id").notNull(),
    claimedAt: text("claimed_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("theme_namespaces_publisher_idx").on(table.publisherId)],
);

export const publishSessions = sqliteTable(
  "publish_sessions",
  {
    id: text("id").primaryKey(),
    publisherId: text("publisher_id").notNull(),
    publisherEmail: text("publisher_email").notNull(),
    buildTokenHash: text("token_hash").notNull(),
    buildTokenExpiresAt: text("token_expires_at").notNull(),
    buildTokenConsumedAt: text("token_consumed_at"),
    publishTokenHash: text("publish_token_hash"),
    publishTokenExpiresAt: text("publish_token_expires_at"),
    publishTokenConsumedAt: text("publish_token_consumed_at"),
    agentPublicKeyJson: text("agent_public_key_json"),
    publishTokenEnvelope: text("publish_token_envelope"),
    status: text("status", { enum: PUBLISH_SESSION_STATUS_IDS }).notNull().default("build_created"),
    validatorVersion: text("validator_version").notNull(),
    termsVersion: text("terms_version").notNull(),
    rightsConfirmedAt: text("rights_confirmed_at"),
    authorConfirmedAt: text("author_confirmed_at"),
    category: text("category", { enum: THEME_CATEGORY_IDS }).notNull(),
    authorPlatform: text("author_platform", { enum: ["github", "x"] }).notNull(),
    authorUrl: text("author_url").notNull(),
    authorProfilesJson: text("author_profiles_json").notNull().default("[]"),
    creatorIdentityId: text("creator_identity_id").references(() => creatorIdentities.id),
    themeRequestId: text("theme_request_id").references(() => themeRequests.id),
    themeId: text("theme_id"),
    themeVersion: text("theme_version"),
    draftManifestJson: text("draft_manifest_json"),
    draftPreviewJson: text("draft_preview_json").notNull().default("{}"),
    draftDigest: text("draft_digest"),
    confirmedDraftDigest: text("confirmed_draft_digest"),
    expectedSha256: text("expected_sha256"),
    archiveKey: text("archive_key"),
    archiveBytes: integer("archive_bytes"),
    attemptCount: integer("attempt_count").notNull().default(0),
    riskLevel: text("risk_level", { enum: PUBLISH_RISK_LEVEL_IDS }),
    decisionReason: text("decision_reason"),
    validationJson: text("validation_json").notNull().default("{}"),
    idempotencyKey: text("idempotency_key"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    completedAt: text("completed_at"),
    archivedAt: text("archived_at"),
  },
  (table) => [
    uniqueIndex("publish_sessions_publisher_idempotency_unique").on(table.publisherId, table.idempotencyKey),
    index("publish_sessions_publisher_created_idx").on(table.publisherId, table.createdAt),
    index("publish_sessions_status_updated_idx").on(table.status, table.updatedAt),
    index("publish_sessions_expiry_idx").on(table.buildTokenExpiresAt),
    index("publish_sessions_publish_expiry_idx").on(table.publishTokenExpiresAt),
    index("publish_sessions_theme_idx").on(table.themeId, table.themeVersion),
    index("publish_sessions_creator_created_idx").on(table.creatorIdentityId, table.createdAt),
    index("publish_sessions_request_created_idx").on(table.themeRequestId, table.createdAt),
  ],
);

export const publishValidationRuns = sqliteTable(
  "publish_validation_runs",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id").notNull().references(() => publishSessions.id, { onDelete: "cascade" }),
    phase: text("phase", { enum: ["build", "preflight", "server"] }).notNull(),
    validatorVersion: text("validator_version").notNull(),
    valid: integer("valid").notNull(),
    archiveSha256: text("archive_sha256"),
    errorsJson: text("errors_json").notNull().default("[]"),
    warningsJson: text("warnings_json").notNull().default("[]"),
    coverageJson: text("coverage_json").notNull().default("{}"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("publish_validation_runs_session_created_idx").on(table.sessionId, table.createdAt),
  ],
);

export const themeLikes = sqliteTable(
  "theme_likes",
  {
    id: text("id").primaryKey(),
    themeId: text("theme_id").notNull(),
    actorKind: text("actor_kind", { enum: ["anonymous", "user"] }).notNull(),
    actorKeyHash: text("actor_key_hash").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("theme_likes_theme_actor_unique").on(table.themeId, table.actorKind, table.actorKeyHash),
    index("theme_likes_theme_created_idx").on(table.themeId, table.createdAt),
  ],
);

export const themeLikeRateLimits = sqliteTable(
  "theme_like_rate_limits",
  {
    actorKind: text("actor_kind", { enum: ["anonymous", "user"] }).notNull(),
    actorKeyHash: text("actor_key_hash").notNull(),
    windowSeconds: integer("window_seconds").notNull(),
    windowStartedAt: integer("window_started_at").notNull(),
    requestCount: integer("request_count").notNull().default(0),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.actorKind, table.actorKeyHash, table.windowSeconds] }),
    index("theme_like_rate_limits_updated_idx").on(table.updatedAt),
  ],
);

export const themeDownloadDaily = sqliteTable(
  "theme_download_daily",
  {
    themeId: text("theme_id").notNull(),
    version: text("version").notNull(),
    day: text("day").notNull(),
    downloadCount: integer("download_count").notNull().default(0),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.themeId, table.version, table.day] }),
    index("theme_download_daily_day_idx").on(table.day),
  ],
);

export const themeDownloadDedup = sqliteTable(
  "theme_download_dedup",
  {
    themeId: text("theme_id").notNull(),
    version: text("version").notNull(),
    day: text("day").notNull(),
    actorKeyHash: text("actor_key_hash").notNull(),
    expiresAt: integer("expires_at").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.themeId, table.version, table.day, table.actorKeyHash] }),
    index("theme_download_dedup_expiry_idx").on(table.expiresAt),
  ],
);

export const themeRequests = sqliteTable(
  "theme_requests",
  {
    id: text("id").primaryKey(),
    requesterKeyHash: text("requester_key_hash").notNull(),
    title: text("title").notNull(),
    brief: text("brief").notNull(),
    category: text("category", { enum: THEME_CATEGORY_IDS }).notNull(),
    status: text("status", { enum: THEME_REQUEST_STATUS_IDS }).notNull().default("open"),
    voteCount: integer("vote_count").notNull().default(0),
    claimedCreatorIdentityId: text("claimed_creator_identity_id").references(() => creatorIdentities.id),
    fulfilledThemeId: text("fulfilled_theme_id"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    claimedAt: text("claimed_at"),
    fulfilledAt: text("fulfilled_at"),
  },
  (table) => [
    index("theme_requests_status_votes_idx").on(table.status, table.voteCount),
    index("theme_requests_category_created_idx").on(table.category, table.createdAt),
    index("theme_requests_claimed_creator_idx").on(table.claimedCreatorIdentityId),
    index("theme_requests_requester_created_idx").on(table.requesterKeyHash, table.createdAt),
  ],
);

export const themeRequestVotes = sqliteTable(
  "theme_request_votes",
  {
    requestId: text("request_id").notNull().references(() => themeRequests.id, { onDelete: "cascade" }),
    actorKeyHash: text("actor_key_hash").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.requestId, table.actorKeyHash] }),
    index("theme_request_votes_actor_created_idx").on(table.actorKeyHash, table.createdAt),
  ],
);

export const themeRequestRateLimits = sqliteTable(
  "theme_request_rate_limits",
  {
    actorKeyHash: text("actor_key_hash").notNull(),
    action: text("action", { enum: ["create", "vote", "claim"] }).notNull(),
    windowSeconds: integer("window_seconds").notNull(),
    windowStartedAt: integer("window_started_at").notNull(),
    requestCount: integer("request_count").notNull().default(0),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.actorKeyHash, table.action, table.windowSeconds] }),
    index("theme_request_rate_limits_updated_idx").on(table.updatedAt),
  ],
);

export const themeRequestAssets = sqliteTable(
  "theme_request_assets",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id").notNull().references(() => themeRequests.id, { onDelete: "cascade" }),
    objectKey: text("object_key").notNull(),
    contentType: text("content_type").notNull(),
    sha256: text("sha256").notNull(),
    byteLength: integer("byte_length").notNull(),
    status: text("status", { enum: ["quarantined", "approved", "rejected"] }).notNull().default("quarantined"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    reviewedAt: text("reviewed_at"),
  },
  (table) => [
    uniqueIndex("theme_request_assets_object_key_unique").on(table.objectKey),
    index("theme_request_assets_request_status_idx").on(table.requestId, table.status),
  ],
);

export const contentReports = sqliteTable(
  "content_reports",
  {
    id: text("id").primaryKey(),
    kind: text("kind", { enum: CONTENT_REPORT_KIND_IDS }).notNull(),
    themeId: text("theme_id"),
    themeVersion: text("theme_version"),
    reporterEmail: text("reporter_email"),
    details: text("details").notNull(),
    evidenceUrl: text("evidence_url"),
    sourceKeyHash: text("source_key_hash").notNull(),
    status: text("status", { enum: ["received", "resolved"] }).notNull().default("received"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    resolvedAt: text("resolved_at"),
  },
  (table) => [
    index("content_reports_status_created_idx").on(table.status, table.createdAt),
    index("content_reports_theme_created_idx").on(table.themeId, table.createdAt),
    index("content_reports_source_created_idx").on(table.sourceKeyHash, table.createdAt),
  ],
);

export const contentReportRateLimits = sqliteTable(
  "content_report_rate_limits",
  {
    sourceKeyHash: text("source_key_hash").notNull(),
    windowSeconds: integer("window_seconds").notNull(),
    windowStartedAt: integer("window_started_at").notNull(),
    requestCount: integer("request_count").notNull().default(0),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.sourceKeyHash, table.windowSeconds] }),
    index("content_report_rate_limits_updated_idx").on(table.updatedAt),
  ],
);

export const publisherSocialProfiles = sqliteTable(
  "publisher_social_profiles",
  {
    id: text("id").primaryKey(),
    publisherId: text("publisher_id").notNull(),
    platform: text("platform", { enum: ["x"] }).notNull(),
    username: text("username").notNull(),
    displayName: text("display_name").notNull(),
    profileUrl: text("profile_url").notNull(),
    // Legacy nullable column retained after the direct-profile flow replaced X OAuth.
    verifiedAt: text("verified_at"),
    connectedAt: text("connected_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("publisher_social_profiles_publisher_platform_unique").on(table.publisherId, table.platform),
    index("publisher_social_profiles_publisher_idx").on(table.publisherId),
  ],
);

export type ThemeSubmission = typeof themeSubmissions.$inferSelect;
export type NewThemeSubmission = typeof themeSubmissions.$inferInsert;
export type ThemeLike = typeof themeLikes.$inferSelect;
export type PublisherSocialProfile = typeof publisherSocialProfiles.$inferSelect;
export type PublishSession = typeof publishSessions.$inferSelect;
export type NewPublishSession = typeof publishSessions.$inferInsert;
export type CreatorIdentity = typeof creatorIdentities.$inferSelect;
export type ThemeRequest = typeof themeRequests.$inferSelect;
