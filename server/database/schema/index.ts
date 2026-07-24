import { sql } from 'drizzle-orm'
import { check, index, integer, primaryKey, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core'

const timestamps = {
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
}

export const albums = sqliteTable('albums', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  location: text('location'),
  timezone: text('timezone').notNull(),
  startsOn: text('starts_on').notNull(),
  endsOn: text('ends_on').notNull(),
  coverPhotoId: text('cover_photo_id').references((): AnySQLiteColumn => photos.id, { onDelete: 'set null' }),
  status: text('status', { enum: ['draft', 'published', 'archived'] }).notNull().default('draft'),
  publishedAt: text('published_at'),
  ...timestamps
}, table => [
  uniqueIndex('albums_slug_unique').on(table.slug),
  check('albums_id_ulid_check', sql`length(${table.id}) = 26`),
  check('albums_date_check', sql`length(${table.startsOn}) = 10 AND length(${table.endsOn}) = 10 AND ${table.startsOn} <= ${table.endsOn}`),
  check('albums_status_check', sql`${table.status} IN ('draft', 'published', 'archived')`)
])

export const uploadBatches = sqliteTable('upload_batches', {
  id: text('id').primaryKey(),
  albumId: text('album_id').notNull().references(() => albums.id, { onDelete: 'cascade' }),
  createdBy: text('created_by').notNull(),
  status: text('status', { enum: ['pending', 'uploading', 'review', 'completed', 'failed', 'cancelled'] }).notNull().default('pending'),
  fileTotal: integer('file_total').notNull().default(0),
  fileCompleted: integer('file_completed').notNull().default(0),
  fileFailed: integer('file_failed').notNull().default(0),
  byteTotal: integer('byte_total').notNull().default(0),
  byteCompleted: integer('byte_completed').notNull().default(0),
  byteFailed: integer('byte_failed').notNull().default(0),
  clientManifestJson: text('client_manifest_json'),
  ...timestamps
}, table => [
  check('upload_batches_id_ulid_check', sql`length(${table.id}) = 26`),
  check('upload_batches_status_check', sql`${table.status} IN ('pending', 'uploading', 'review', 'completed', 'failed', 'cancelled')`),
  check('upload_batches_counts_check', sql`${table.fileTotal} >= 0 AND ${table.fileCompleted} >= 0 AND ${table.fileFailed} >= 0 AND ${table.byteTotal} >= 0 AND ${table.byteCompleted} >= 0 AND ${table.byteFailed} >= 0`)
])

export const photographers = sqliteTable('photographers', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  displayName: text('display_name').notNull(),
  bio: text('bio'),
  websiteUrl: text('website_url'),
  ...timestamps
}, table => [
  uniqueIndex('photographers_slug_unique').on(table.slug),
  check('photographers_id_ulid_check', sql`length(${table.id}) = 26`)
])

export const photos = sqliteTable('photos', {
  id: text('id').primaryKey(),
  albumId: text('album_id').notNull().references(() => albums.id, { onDelete: 'cascade' }),
  uploadBatchId: text('upload_batch_id').references(() => uploadBatches.id, { onDelete: 'set null' }),
  photographerId: text('photographer_id').references(() => photographers.id, { onDelete: 'set null' }),
  slug: text('slug').notNull(),
  objectKey: text('object_key').notNull(),
  originalFilename: text('original_filename').notNull(),
  mimeType: text('mime_type').notNull(),
  byteSize: integer('byte_size').notNull(),
  checksum: text('checksum'),
  etag: text('etag'),
  width: integer('width'),
  height: integer('height'),
  orientation: integer('orientation'),
  aspectRatio: real('aspect_ratio'),
  capturedAt: text('captured_at'),
  capturedLocalDate: text('captured_local_date'),
  captureTimezoneSource: text('capture_timezone_source', { enum: ['embedded', 'album_default', 'manual'] }),
  title: text('title'),
  caption: text('caption'),
  altText: text('alt_text'),
  cameraMake: text('camera_make'),
  cameraModel: text('camera_model'),
  cameraSerial: text('camera_serial'),
  lens: text('lens'),
  focalLength: real('focal_length'),
  shutterSpeed: text('shutter_speed'),
  aperture: real('aperture'),
  iso: integer('iso'),
  exposureCompensation: real('exposure_compensation'),
  flash: text('flash'),
  gpsLatitude: real('gps_latitude'),
  gpsLongitude: real('gps_longitude'),
  artist: text('artist'),
  copyright: text('copyright'),
  credit: text('credit'),
  metadataJson: text('metadata_json'),
  status: text('status', { enum: ['uploading', 'processing', 'ready', 'published', 'failed', 'hidden'] }).notNull().default('uploading'),
  sortOrder: integer('sort_order').notNull().default(0),
  featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
  publishedAt: text('published_at'),
  ...timestamps
}, table => [
  uniqueIndex('photos_album_slug_unique').on(table.albumId, table.slug),
  uniqueIndex('photos_object_key_unique').on(table.objectKey),
  index('photos_album_status_capture_idx').on(table.albumId, table.status, table.capturedLocalDate, table.capturedAt),
  index('photos_album_status_sort_idx').on(table.albumId, table.status, table.sortOrder),
  index('photos_photographer_status_idx').on(table.photographerId, table.status, table.capturedAt),
  index('photos_checksum_idx').on(table.checksum),
  check('photos_id_ulid_check', sql`length(${table.id}) = 26`),
  check('photos_status_check', sql`${table.status} IN ('uploading', 'processing', 'ready', 'published', 'failed', 'hidden')`),
  check('photos_timezone_source_check', sql`${table.captureTimezoneSource} IS NULL OR ${table.captureTimezoneSource} IN ('embedded', 'album_default', 'manual')`),
  check('photos_dimensions_check', sql`(${table.width} IS NULL OR ${table.width} > 0) AND (${table.height} IS NULL OR ${table.height} > 0) AND ${table.byteSize} >= 0`)
])

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  category: text('category', { enum: ['aircraft', 'activity', 'team', 'people', 'location', 'other'] }).notNull().default('other'),
  description: text('description'),
  ...timestamps
}, table => [
  uniqueIndex('tags_slug_unique').on(table.slug),
  check('tags_id_ulid_check', sql`length(${table.id}) = 26`),
  check('tags_category_check', sql`${table.category} IN ('aircraft', 'activity', 'team', 'people', 'location', 'other')`)
])

export const tagAliases = sqliteTable('tag_aliases', {
  id: text('id').primaryKey(),
  tagId: text('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
  aliasNormalized: text('alias_normalized').notNull()
}, table => [
  uniqueIndex('tag_aliases_normalized_unique').on(table.aliasNormalized),
  check('tag_aliases_id_ulid_check', sql`length(${table.id}) = 26`)
])

export const photoTags = sqliteTable('photo_tags', {
  photoId: text('photo_id').notNull().references(() => photos.id, { onDelete: 'cascade' }),
  tagId: text('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
  source: text('source', { enum: ['embedded', 'manual', 'suggested'] }).notNull(),
  confidence: real('confidence')
}, table => [
  primaryKey({ columns: [table.photoId, table.tagId] }),
  index('photo_tags_tag_photo_idx').on(table.tagId, table.photoId),
  check('photo_tags_source_check', sql`${table.source} IN ('embedded', 'manual', 'suggested')`),
  check('photo_tags_confidence_check', sql`${table.confidence} IS NULL OR (${table.confidence} >= 0 AND ${table.confidence} <= 1)`)
])

export type AlbumRow = typeof albums.$inferSelect
export type TagRow = typeof tags.$inferSelect
