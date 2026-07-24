PRAGMA foreign_keys = ON;

CREATE TABLE `albums` (
  `id` text PRIMARY KEY NOT NULL CHECK(length(`id`) = 26),
  `slug` text NOT NULL,
  `title` text NOT NULL,
  `description` text,
  `location` text,
  `timezone` text NOT NULL,
  `starts_on` text NOT NULL,
  `ends_on` text NOT NULL,
  `cover_photo_id` text REFERENCES `photos`(`id`) ON DELETE SET NULL,
  `status` text NOT NULL DEFAULT 'draft' CHECK(`status` IN ('draft', 'published', 'archived')),
  `published_at` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL,
  CONSTRAINT `albums_date_check` CHECK(length(`starts_on`) = 10 AND length(`ends_on`) = 10 AND `starts_on` <= `ends_on`)
);

CREATE UNIQUE INDEX `albums_slug_unique` ON `albums` (`slug`);

CREATE TABLE `upload_batches` (
  `id` text PRIMARY KEY NOT NULL CHECK(length(`id`) = 26),
  `album_id` text NOT NULL REFERENCES `albums`(`id`) ON DELETE CASCADE,
  `created_by` text NOT NULL,
  `status` text NOT NULL DEFAULT 'pending' CHECK(`status` IN ('pending', 'uploading', 'review', 'completed', 'failed', 'cancelled')),
  `file_total` integer NOT NULL DEFAULT 0,
  `file_completed` integer NOT NULL DEFAULT 0,
  `file_failed` integer NOT NULL DEFAULT 0,
  `byte_total` integer NOT NULL DEFAULT 0,
  `byte_completed` integer NOT NULL DEFAULT 0,
  `byte_failed` integer NOT NULL DEFAULT 0,
  `client_manifest_json` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL,
  CONSTRAINT `upload_batches_counts_check` CHECK(
    `file_total` >= 0 AND `file_completed` >= 0 AND `file_failed` >= 0
    AND `byte_total` >= 0 AND `byte_completed` >= 0 AND `byte_failed` >= 0
  )
);

CREATE TABLE `photographers` (
  `id` text PRIMARY KEY NOT NULL CHECK(length(`id`) = 26),
  `slug` text NOT NULL,
  `display_name` text NOT NULL,
  `bio` text,
  `website_url` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE UNIQUE INDEX `photographers_slug_unique` ON `photographers` (`slug`);

CREATE TABLE `photos` (
  `id` text PRIMARY KEY NOT NULL CHECK(length(`id`) = 26),
  `album_id` text NOT NULL REFERENCES `albums`(`id`) ON DELETE CASCADE,
  `upload_batch_id` text REFERENCES `upload_batches`(`id`) ON DELETE SET NULL,
  `photographer_id` text REFERENCES `photographers`(`id`) ON DELETE SET NULL,
  `slug` text NOT NULL,
  `object_key` text NOT NULL,
  `original_filename` text NOT NULL,
  `mime_type` text NOT NULL,
  `byte_size` integer NOT NULL CHECK(`byte_size` >= 0),
  `checksum` text,
  `etag` text,
  `width` integer CHECK(`width` IS NULL OR `width` > 0),
  `height` integer CHECK(`height` IS NULL OR `height` > 0),
  `orientation` integer,
  `aspect_ratio` real,
  `captured_at` text,
  `captured_local_date` text CHECK(`captured_local_date` IS NULL OR length(`captured_local_date`) = 10),
  `capture_timezone_source` text CHECK(`capture_timezone_source` IS NULL OR `capture_timezone_source` IN ('embedded', 'album_default', 'manual')),
  `title` text,
  `caption` text,
  `alt_text` text,
  `camera_make` text,
  `camera_model` text,
  `camera_serial` text,
  `lens` text,
  `focal_length` real,
  `shutter_speed` text,
  `aperture` real,
  `iso` integer,
  `exposure_compensation` real,
  `flash` text,
  `gps_latitude` real,
  `gps_longitude` real,
  `artist` text,
  `copyright` text,
  `credit` text,
  `metadata_json` text,
  `status` text NOT NULL DEFAULT 'uploading' CHECK(`status` IN ('uploading', 'processing', 'ready', 'published', 'failed', 'hidden')),
  `sort_order` integer NOT NULL DEFAULT 0,
  `featured` integer NOT NULL DEFAULT 0 CHECK(`featured` IN (0, 1)),
  `published_at` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE UNIQUE INDEX `photos_album_slug_unique` ON `photos` (`album_id`, `slug`);
CREATE UNIQUE INDEX `photos_object_key_unique` ON `photos` (`object_key`);
CREATE INDEX `photos_album_status_capture_idx` ON `photos` (`album_id`, `status`, `captured_local_date`, `captured_at`);
CREATE INDEX `photos_album_status_sort_idx` ON `photos` (`album_id`, `status`, `sort_order`);
CREATE INDEX `photos_photographer_status_idx` ON `photos` (`photographer_id`, `status`, `captured_at`);
CREATE INDEX `photos_checksum_idx` ON `photos` (`checksum`);

CREATE TABLE `tags` (
  `id` text PRIMARY KEY NOT NULL CHECK(length(`id`) = 26),
  `slug` text NOT NULL,
  `name` text NOT NULL,
  `category` text NOT NULL DEFAULT 'other' CHECK(`category` IN ('aircraft', 'activity', 'team', 'people', 'location', 'other')),
  `description` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE UNIQUE INDEX `tags_slug_unique` ON `tags` (`slug`);

CREATE TABLE `tag_aliases` (
  `id` text PRIMARY KEY NOT NULL CHECK(length(`id`) = 26),
  `tag_id` text NOT NULL REFERENCES `tags`(`id`) ON DELETE CASCADE,
  `alias_normalized` text NOT NULL
);

CREATE UNIQUE INDEX `tag_aliases_normalized_unique` ON `tag_aliases` (`alias_normalized`);

CREATE TABLE `photo_tags` (
  `photo_id` text NOT NULL REFERENCES `photos`(`id`) ON DELETE CASCADE,
  `tag_id` text NOT NULL REFERENCES `tags`(`id`) ON DELETE CASCADE,
  `source` text NOT NULL CHECK(`source` IN ('embedded', 'manual', 'suggested')),
  `confidence` real CHECK(`confidence` IS NULL OR (`confidence` >= 0 AND `confidence` <= 1)),
  PRIMARY KEY (`photo_id`, `tag_id`)
);

CREATE INDEX `photo_tags_tag_photo_idx` ON `photo_tags` (`tag_id`, `photo_id`);
