CREATE TABLE `creator_identities` (
	`id` text PRIMARY KEY NOT NULL,
	`publisher_id` text,
	`platform` text NOT NULL,
	`username` text NOT NULL,
	`username_normalized` text NOT NULL,
	`display_name` text NOT NULL,
	`profile_url` text NOT NULL,
	`trust_level` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `creator_identities_platform_username_unique` ON `creator_identities` (`platform`,`username_normalized`);--> statement-breakpoint
CREATE INDEX `creator_identities_publisher_idx` ON `creator_identities` (`publisher_id`);--> statement-breakpoint
CREATE INDEX `creator_identities_status_created_idx` ON `creator_identities` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `creator_identity_aliases` (
	`platform` text NOT NULL,
	`username_normalized` text NOT NULL,
	`creator_identity_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`platform`, `username_normalized`),
	FOREIGN KEY (`creator_identity_id`) REFERENCES `creator_identities`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `creator_identity_aliases_identity_idx` ON `creator_identity_aliases` (`creator_identity_id`);--> statement-breakpoint
CREATE TABLE `theme_download_daily` (
	`theme_id` text NOT NULL,
	`version` text NOT NULL,
	`day` text NOT NULL,
	`download_count` integer DEFAULT 0 NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`theme_id`, `version`, `day`)
);
--> statement-breakpoint
CREATE INDEX `theme_download_daily_day_idx` ON `theme_download_daily` (`day`);--> statement-breakpoint
CREATE TABLE `theme_download_dedup` (
	`theme_id` text NOT NULL,
	`version` text NOT NULL,
	`day` text NOT NULL,
	`actor_key_hash` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`theme_id`, `version`, `day`, `actor_key_hash`)
);
--> statement-breakpoint
CREATE INDEX `theme_download_dedup_expiry_idx` ON `theme_download_dedup` (`expires_at`);--> statement-breakpoint
CREATE TABLE `theme_request_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`request_id` text NOT NULL,
	`object_key` text NOT NULL,
	`content_type` text NOT NULL,
	`sha256` text NOT NULL,
	`byte_length` integer NOT NULL,
	`status` text DEFAULT 'quarantined' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`reviewed_at` text,
	FOREIGN KEY (`request_id`) REFERENCES `theme_requests`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `theme_request_assets_object_key_unique` ON `theme_request_assets` (`object_key`);--> statement-breakpoint
CREATE INDEX `theme_request_assets_request_status_idx` ON `theme_request_assets` (`request_id`,`status`);--> statement-breakpoint
CREATE TABLE `theme_request_rate_limits` (
	`actor_key_hash` text NOT NULL,
	`action` text NOT NULL,
	`window_seconds` integer NOT NULL,
	`window_started_at` integer NOT NULL,
	`request_count` integer DEFAULT 0 NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`actor_key_hash`, `action`, `window_seconds`)
);
--> statement-breakpoint
CREATE INDEX `theme_request_rate_limits_updated_idx` ON `theme_request_rate_limits` (`updated_at`);--> statement-breakpoint
CREATE TABLE `theme_request_votes` (
	`request_id` text NOT NULL,
	`actor_key_hash` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`request_id`, `actor_key_hash`),
	FOREIGN KEY (`request_id`) REFERENCES `theme_requests`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `theme_request_votes_actor_created_idx` ON `theme_request_votes` (`actor_key_hash`,`created_at`);--> statement-breakpoint
CREATE TABLE `theme_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`requester_key_hash` text NOT NULL,
	`title` text NOT NULL,
	`brief` text NOT NULL,
	`category` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`vote_count` integer DEFAULT 0 NOT NULL,
	`claimed_creator_identity_id` text,
	`fulfilled_theme_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`claimed_at` text,
	`fulfilled_at` text,
	FOREIGN KEY (`claimed_creator_identity_id`) REFERENCES `creator_identities`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `theme_requests_status_votes_idx` ON `theme_requests` (`status`,`vote_count`);--> statement-breakpoint
CREATE INDEX `theme_requests_category_created_idx` ON `theme_requests` (`category`,`created_at`);--> statement-breakpoint
CREATE INDEX `theme_requests_claimed_creator_idx` ON `theme_requests` (`claimed_creator_identity_id`);--> statement-breakpoint
CREATE INDEX `theme_requests_requester_created_idx` ON `theme_requests` (`requester_key_hash`,`created_at`);--> statement-breakpoint
ALTER TABLE `theme_submissions` ADD `creator_identity_id` text REFERENCES creator_identities(id);--> statement-breakpoint
CREATE INDEX `theme_submissions_creator_status_idx` ON `theme_submissions` (`creator_identity_id`,`status`);