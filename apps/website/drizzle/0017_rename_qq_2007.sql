UPDATE `theme_namespaces`
SET `theme_id` = 'qq-2007'
WHERE `theme_id` = 'codex-qq-2007-centered-v2';--> statement-breakpoint

UPDATE `theme_submissions`
SET
  `theme_id` = 'qq-2007',
  `name` = 'qq 2007',
  `design_story` = replace(`design_story`, 'Codex QQ 2007 Centered V2', 'qq 2007'),
  `archive_key` = 'registry/qq-2007/1.0.0.zip',
  `archive_sha256` = '5081a526f44a682c16ab2084b9c8eeded69991f77b21ba96d7ca8326128e13b9',
  `archive_bytes` = 2702018,
  `manifest_json` = json_set(
    `manifest_json`,
    '$.id', 'qq-2007',
    '$.name', 'qq 2007',
    '$.homepage', 'https://getcodextheme.com/themes/qq-2007',
    '$.designStory', replace(json_extract(`manifest_json`, '$.designStory'), 'Codex QQ 2007 Centered V2', 'qq 2007')
  ),
  `gallery_assets_json` = replace(`gallery_assets_json`, 'registry/codex-qq-2007-centered-v2/', 'registry/qq-2007/'),
  `updated_at` = CURRENT_TIMESTAMP
WHERE `theme_id` = 'codex-qq-2007-centered-v2' AND `version` = '1.0.0';--> statement-breakpoint

UPDATE `publish_sessions`
SET
  `theme_id` = 'qq-2007',
  `draft_manifest_json` = json_set(
    `draft_manifest_json`,
    '$.id', 'qq-2007',
    '$.name', 'qq 2007',
    '$.homepage', 'https://getcodextheme.com/themes/qq-2007',
    '$.designStory', replace(json_extract(`draft_manifest_json`, '$.designStory'), 'Codex QQ 2007 Centered V2', 'qq 2007')
  ),
  `draft_digest` = 'b7e356a75c04d9eeb0bbf1ab054b8e168f2de1597f126113cc1486bc5e44f75e',
  `confirmed_draft_digest` = 'b7e356a75c04d9eeb0bbf1ab054b8e168f2de1597f126113cc1486bc5e44f75e',
  `expected_sha256` = 'f8c3006eb88109b7c09f8f25d75764e12a0f82c4dfb798ec5e80313d2c853bef',
  `archive_key` = 'registry/qq-2007/1.0.0.zip',
  `archive_bytes` = 2702018,
  `updated_at` = CURRENT_TIMESTAMP
WHERE `id` = '05a1502d-1ce8-4f40-a48f-ed04c6692164'
  AND `theme_id` = 'codex-qq-2007-centered-v2';--> statement-breakpoint

UPDATE `theme_likes`
SET `theme_id` = 'qq-2007'
WHERE `theme_id` = 'codex-qq-2007-centered-v2';--> statement-breakpoint

UPDATE `theme_download_daily`
SET `theme_id` = 'qq-2007'
WHERE `theme_id` = 'codex-qq-2007-centered-v2';--> statement-breakpoint

UPDATE `theme_download_dedup`
SET `theme_id` = 'qq-2007'
WHERE `theme_id` = 'codex-qq-2007-centered-v2';--> statement-breakpoint

UPDATE `content_reports`
SET `theme_id` = 'qq-2007'
WHERE `theme_id` = 'codex-qq-2007-centered-v2';--> statement-breakpoint

UPDATE `theme_requests`
SET `fulfilled_theme_id` = 'qq-2007', `updated_at` = CURRENT_TIMESTAMP
WHERE `fulfilled_theme_id` = 'codex-qq-2007-centered-v2';--> statement-breakpoint

INSERT INTO `publish_validation_runs` (
  `id`,
  `session_id`,
  `phase`,
  `validator_version`,
  `valid`,
  `archive_sha256`,
  `errors_json`,
  `warnings_json`,
  `coverage_json`
)
SELECT
  '89b58d59-f873-44a0-86f0-22007a11a0ee',
  `id`,
  'server',
  `validator_version`,
  1,
  '5081a526f44a682c16ab2084b9c8eeded69991f77b21ba96d7ca8326128e13b9',
  '[]',
  '[]',
  coalesce(json_extract(`validation_json`, '$.coverage'), '{}')
FROM `publish_sessions`
WHERE `id` = '05a1502d-1ce8-4f40-a48f-ed04c6692164'
  AND `theme_id` = 'qq-2007';
