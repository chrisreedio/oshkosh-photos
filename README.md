# Oshkosh Gallery

A fast, public photo gallery for Ben's aviation photography, beginning with
EAA AirVenture Oshkosh 2026.

The first collection is expected to contain roughly 5,000 photos and 423 GB of
source files from a Sony α7 IV. Visitors should be able to browse a trip by day,
filter photos by aircraft or subject tags, and view responsive, high-quality
images. Ben should be able to upload and organize a shoot without needing a
developer.

This README is the initial product and technical plan. Decisions marked
**proposed** should be validated with a small representative batch before the
full library is uploaded.

## MVP definition

The first releasable version should support:

- A public album page for "EAA AirVenture Oshkosh 2026"
- Browse by event day using the photo's local capture date
- Browse and filter by tags such as `F-4U Corsair`, `Aerobatics`, and `F-16`
- A responsive photo grid, full-screen lightbox, keyboard navigation, and
  shareable photo URLs
- An authenticated admin area for Ben and the site owner
- Batch uploads with progress, retries, duplicate detection, and resumability
- Automatic import of useful EXIF, IPTC, and XMP metadata
- Bulk selection, bulk tagging, publishing, unpublishing, and cover-photo
  selection
- Public access only to published albums and photos
- Useful alt text, Open Graph metadata, and sitemap entries

Not required for the first release:

- Public user accounts, comments, favorites, or print sales
- Automatic aircraft recognition
- Hosting the entire RAW archive as part of the public gallery
- A general-purpose digital asset management system
- Per-photo manual data entry when a batch operation or embedded keyword will do

## Recommended architecture

| Concern | Proposed choice | Why |
| --- | --- | --- |
| Application | Nuxt 4 + TypeScript | Familiar Vue stack with public SSR pages and server API routes in one project |
| UI | Nuxt UI and its official dashboard template | Provides the admin shell, tables, forms, dialogs, command palette, and accessible components without designing an admin panel from zero |
| Hosting | Cloudflare Workers | Runs the Nuxt/Nitro application close to visitors with little infrastructure to manage |
| Catalog | Cloudflare D1 + Drizzle ORM | Albums, photos, tags, and joins are relational; the expected catalog is small |
| Object storage | Cloudflare R2 | S3-compatible storage with no R2 egress charge and direct browser uploads |
| Image delivery | Cloudflare Images binding over private R2 | Generates responsive AVIF/WebP/JPEG variants at the edge without permanently storing every size |
| Admin authentication | Cloudflare Access | Email/identity-provider login and an allowlist for the two admins, with no password system in the application |
| Validation | Zod shared by UI and API | One definition for request validation and form errors |
| Tests | Vitest + Nuxt Test Utils + Playwright | Unit coverage for domain rules and browser coverage for the upload and gallery paths |

Cloudflare has an official
[Nuxt-on-Workers deployment path](https://developers.cloudflare.com/workers/framework-guides/web-apps/more-web-frameworks/nuxt/),
and the
[official Nuxt UI dashboard template](https://github.com/nuxt-ui-templates/dashboard)
is a useful starting point rather than a separate admin product.

### Why not Directus, Strapi, or a Laravel admin?

A generic CMS would provide CRUD screens quickly, but large resumable uploads,
EXIF review, album-day grouping, and photo bulk operations would still need
custom work. It would also introduce a persistent Node/PHP service and usually a
separate database. The Nuxt UI dashboard template gives us the reusable admin
shell while the application retains a photo-specific workflow and a single
Cloudflare deployment.

If the admin grows into a full asset-management product, Directus or a Laravel
backend can be reconsidered. The R2 objects and ordinary SQL schema keep that
migration possible.

## Storage strategy: archive versus gallery

The source set averages about 85 MB per file (`423 GB / 5,000`), so it likely
contains Sony ARW files, large TIFFs, or both. Those are valuable masters but
poor web delivery files.

Use two clearly separated sets:

1. **Master archive** — original ARW/TIFF/JPEG files, preserved locally on at
   least two drives. An optional private R2 archive is a backup, not the website's
   only copy.
2. **Gallery masters** — color-corrected JPEG exports, proposed at 4,000–5,000
   pixels on the long edge, sRGB, quality 85–90, with metadata retained. Keep
   every exported file under 20 MB so it fits the current Images binding input
   limit. These are what the website stores and transforms.

At current published R2 Standard pricing, 423 GB held for a full month is about
`(423 - 10 included) × $0.015 = $6.20/month` before operations. A 40 GB gallery
export is about `$0.45/month` after the included 10 GB. Confirm actual pricing
before launch in the [R2 pricing documentation](https://developers.cloudflare.com/r2/pricing/).

Recommended first import:

- Choose 50–100 representative photos across multiple days.
- Export them from Lightroom with the intended dimensions, color space, and
  metadata settings.
- Confirm every gallery export is below the Images binding's 20 MB input limit.
- Include JPEG, ARW, portrait, landscape, high-ISO, GPS, and edited examples.
- Validate color, orientation, metadata, mobile performance, and upload recovery.
- Only then export and ingest all 5,000 photos.

Do not delete or reformat the camera cards until the masters exist in at least
two verified locations.

## Upload and processing flow

Image files must not pass through a Nuxt server request. R2 supports direct
uploads using short-lived presigned URLs. A single direct `PUT` is sufficient
for gallery masters under 20 MB; multipart upload remains an archive-only option
for large originals because parts can be retried. See
[R2 upload methods](https://developers.cloudflare.com/r2/objects/upload-objects/)
and [presigned URL security](https://developers.cloudflare.com/r2/api/s3/presigned-urls/).

```text
Ben selects files and an album
          |
          v
Browser reads metadata and computes a fingerprint
          |
          v
Admin API validates access, reserves photo records,
and returns short-lived upload authorization
          |
          v
Browser uploads directly to private R2
          |
          v
Browser completes the batch; API verifies object size/ETag,
normalizes metadata, and marks photos ready for review
          |
          v
Ben bulk-edits tags/day/status and publishes
          |
          v
Public gallery reads D1 and serves responsive R2 images
through Cloudflare Images
```

Implementation requirements:

- Upload 3–4 gallery files concurrently, not the whole batch at once.
- Persist the batch manifest and completed-file state in IndexedDB. After a
  reload, let Ben reselect the same folder and skip completed fingerprints.
- Treat multipart uploads for optional RAW archival as a separate workflow;
  prefer an established S3-compatible tool such as `rclone` for that job.
- Use generated UUID/ULID object keys; never trust a filename as an R2 key.
- Restrict upload MIME type, size, object key, and URL lifetime.
- Configure R2 CORS only for production and local development origins.
- Calculate a content hash when practical. At minimum use
  `album + filename + byte size + captured_at` as an early duplicate warning.
- Keep original filename and relative import path as metadata, not object identity.
- Treat presigned URLs as secrets and use short expirations.
- Verify the uploaded object before changing a photo to `ready`.
- Never publish a batch automatically unless the uploader explicitly requests it.
- Record failures per file so successful files do not need to be resent.

R2 can emit
[object-create notifications](https://developers.cloudflare.com/r2/buckets/event-notifications/)
to a Cloudflare Queue. That is useful later for reconciliation and asynchronous
work, but the MVP should not depend on a Worker downloading and decoding every
large RAW file. Metadata extraction and web JPEG export are better done on Ben's
machine, where the source already exists.

## Metadata strategy

Metadata should be extracted in the browser before upload and submitted as
structured JSON with the upload reservation. The server normalizes and validates
it before storage. A library such as `exifr` can read common EXIF/IPTC/XMP data;
the representative import must confirm Sony α7 IV ARW and Lightroom-exported
JPEG behavior before the library is adopted.

Capture when present:

| Group | Fields |
| --- | --- |
| Identity | original filename, file size, MIME type, checksum |
| Capture | `DateTimeOriginal`, timezone offset, subsecond time |
| Camera | make, model, serial number (private), lens, focal length |
| Exposure | shutter speed, aperture, ISO, exposure compensation, flash |
| Image | width, height, orientation, color space |
| Location | GPS coordinates (private by default) |
| Authorship | artist/creator, copyright, credit, source |
| Editorial | title, description/caption, rating, label, IPTC/XMP keywords |

Rules:

- The embedded capture time is the source of truth, not file creation time.
- Store `captured_at` as UTC when the source contains an offset.
- Also store `captured_local_date` explicitly for stable day browsing.
- Default an AirVenture album to `America/Chicago` when the camera provides no
  offset, and flag this assumption for batch review.
- Keep raw extracted metadata in a JSON column so future fields can be recovered
  without re-reading the original.
- Do not expose camera serial numbers or precise GPS coordinates publicly.
- Map Lightroom/IPTC/XMP keywords to tags during import.
- Preserve Ben's embedded copyright and credit on every public photo record.

EXIF cannot tell us that a plane is an F-16 unless someone already added a
keyword. The lowest-effort reliable tagging workflow is:

1. Ben keywords photos in Lightroom when convenient.
2. Import those keywords automatically.
3. In admin, select many neighboring photos and apply normalized tags once.
4. Add AI-assisted suggestions later, always with human confirmation.

Use canonical tags with aliases. For example, `F4U`, `Corsair`, and `F-4U` can
all resolve to the displayed tag `F-4U Corsair`.

## Data model

The initial relational model:

```text
albums 1 ──────< photos >────── 1 upload_batches
  |                ├──────────── 1 photographers
  |                |
  |                v
  |           photo_tags >───── 1 tags
  |
  └── cover_photo_id -> photos
```

### `albums`

- `id`
- `slug` (unique)
- `title`
- `description`
- `location`
- `timezone`
- `starts_on`, `ends_on`
- `cover_photo_id` (nullable)
- `status` (`draft`, `published`, `archived`)
- `published_at`
- timestamps

### `photos`

- `id`
- `album_id`
- `upload_batch_id`
- `photographer_id` (nullable; public credit, separate from the uploading admin)
- `slug` (unique within album)
- `object_key`
- `original_filename`
- `mime_type`, `byte_size`, `checksum`, `etag`
- `width`, `height`, `orientation`, `aspect_ratio`
- `captured_at` (UTC, nullable)
- `captured_local_date`
- `capture_timezone_source` (`embedded`, `album_default`, `manual`)
- `title`, `caption`, `alt_text`
- selected camera/exposure fields
- private GPS and camera-serial fields
- `metadata_json`
- `status` (`uploading`, `processing`, `ready`, `published`, `failed`, `hidden`)
- `sort_order`, `featured`
- `published_at`
- timestamps

### `photographers`

- `id`
- `slug` (unique)
- `display_name`
- `bio`, `website_url`
- timestamps

Photographer profiles are deliberately separate from administrator identities.
Cloudflare Access identifies who uploaded or edited a batch through
`upload_batches.created_by`; `photos.photographer_id` identifies who made the
photograph and supports public author/photographer filters. One administrator
may upload for another photographer, and an administrator may also be a
photographer.

### `tags`

- `id`
- `slug` (unique)
- `name`
- `category` (`aircraft`, `activity`, `team`, `people`, `location`, `other`)
- `description`
- timestamps

### `tag_aliases`

- `id`
- `tag_id`
- `alias_normalized` (unique)

### `photo_tags`

- `photo_id`
- `tag_id`
- `source` (`embedded`, `manual`, `suggested`)
- `confidence` (nullable)
- composite primary key on photo and tag

### `upload_batches`

- `id`
- `album_id`
- `created_by`
- `status`
- file and byte totals/completed/failed
- `client_manifest_json`
- timestamps

Indexes should cover:

- `(album_id, status, captured_local_date, captured_at)`
- `(album_id, status, sort_order)`
- `photos(checksum)`
- `(photographer_id, status, captured_at)`
- `photo_tags(tag_id, photo_id)`
- `tags(slug)`

D1 is comfortably sized for this catalog. Its free tier currently includes
millions of rows read per day and 5 GB total storage; consult
[D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) before
deployment because limits and prices can change.

## URLs and public experience

Proposed routes:

```text
/                                      Album index / featured album
/albums/:albumSlug                     Album overview and days
/albums/:albumSlug/day/:yyyy-mm-dd     Photos captured that local day
/albums/:albumSlug/tags/:tagSlug       Photos with a tag in this album
/tags/:tagSlug                         Tag across all published albums
/photographers/:photographerSlug       Photographer profile and published work
/photos/:photoId/:photoSlug            Stable, shareable photo page

/admin                                 Admin dashboard
/admin/albums                          Album management
/admin/albums/:albumId                 Album editor
/admin/albums/:albumId/upload          Batch uploader
/admin/batches/:batchId                Upload/review progress
/admin/photos                          Search and bulk editor
/admin/tags                            Canonical tags and aliases
```

Public APIs return only published data. Admin APIs live under `/api/admin/**`
and require Access authentication. Pagination should be cursor-based and public
responses should be cacheable.

Gallery behavior:

- Default an album to chronological order, with an optional curated sort.
- Keep day and tag filters in the URL.
- Use a justified or masonry-like grid without causing layout shifts: dimensions
  are known before image load.
- Use native lazy loading near the viewport and avoid rendering all 5,000 DOM
  nodes at once.
- Provide thumbnail, grid, lightbox, and social-card transformations.
- Negotiate output from the browser's `Accept` header so supported browsers
  receive AVIF or WebP, with JPEG as the fallback.
- Include width and height in markup and a sensible `srcset`.
- Preload only the likely next lightbox image.
- Add an optional discreet watermark later; do not bake it into masters.

The image route should read a published gallery master through the private R2
binding, pass its byte stream into the Images binding, allow only named variants
and supported output formats, and return a long-lived cached response. The
Images binding currently accepts inputs up to 20 MB and its output is not cached
automatically, so both the export-size check and Workers Cache configuration are
requirements. See
[optimizing private R2 images in a Worker](https://developers.cloudflare.com/images/optimization/binding/).

Cloudflare describes R2 plus Images transformations as the flexible,
cost-effective path when object-level control is needed. Current Images pricing
includes 5,000 unique transformations per month on the free plan; paid
transformations are currently $0.50 per additional 1,000. The Worker binding
may require enabling the paid Images subscription even when usage is small.
Review
[Cloudflare Images architecture](https://developers.cloudflare.com/images/get-started/introduction/)
and [Images pricing](https://developers.cloudflare.com/images/pricing/) before
choosing the final variant count.

## Admin and authentication

Cloudflare Access is the MVP authentication system. Configure Access
applications for both:

- `oshkosh.photos/admin/*`
- `oshkosh.photos/api/admin/*`

Allow only the exact email addresses of each approved administrator through a
one-time PIN or an existing identity provider. The allowlist may contain
multiple uploaders. Protecting the API matters: Nuxt route middleware only
improves navigation and is not a security boundary.

The server should additionally validate the Access JWT and derive `created_by`
and audit fields from its verified email claim. Never accept the uploader's
identity from request JSON.

This avoids:

- Password storage and reset flows
- Registration and email-verification screens
- Session tables and auth-provider code
- A public account system that the gallery does not need

Cloudflare Access has free and paid plans with seat limits, so confirm the
current plan in the dashboard before relying on it. If the site later needs
in-app roles or public accounts, replace this with Better Auth or Auth.js backed
by D1; do not add that complexity preemptively.

Photo-specific admin screens:

- **Dashboard:** albums, unpublished counts, recent batches, failed files
- **Uploader:** album picker, drag/drop or folder selection, totals, progress,
  pause/resume, errors
- **Batch review:** day grouping, metadata warnings, duplicates, publish action
- **Photo library:** virtualized grid, filters, multi-select, bulk tags/status/day
- **Photo editor:** preview, caption, alt text, tags, metadata, feature/hide
- **Tags:** canonical name, category, aliases, merge

Destructive operations should initially soft-hide database records. Permanent R2
deletion should be a separate, confirmed action with an audit trail.

## Security and privacy checklist

- [ ] Keep the R2 bucket private; expose delivery through controlled application
      or image-transform routes.
- [ ] Restrict Access policies to exact administrator identities.
- [ ] Validate Access JWTs on every admin API request.
- [ ] Give the application a bucket-scoped R2 credential with minimum permissions.
- [ ] Never expose R2 secrets to the browser.
- [ ] Limit presigned upload scope, content type, size, key, and lifetime.
- [ ] Restrict R2 CORS origins and methods.
- [ ] Validate file signatures as well as extensions/MIME claims.
- [ ] Strip private GPS and camera serial data from public API responses.
- [ ] Rate-limit public and upload-authorization endpoints.
- [ ] Escape captions and metadata; do not render embedded HTML.
- [ ] Add audit records for publish, unpublish, metadata edits, and deletion.
- [ ] Back up D1 and test restoration.
- [ ] Keep independent copies of master photos; R2 is not the sole archive.

## Cost shape

This should remain a low-cost site. The meaningful cost drivers are:

- R2 GB-month storage
- Cloudflare Images unique transformations
- Worker requests/CPU if traffic becomes significant
- D1 rows read if queries are unindexed or responses are not cached

For 5,000 gallery JPEGs at 8 MB average, the source set is about 40 GB. At
current list prices, storage is under $1/month after the R2 allowance. If every
photo is requested in three image sizes during one month, that is 15,000 unique
transformations: roughly 10,000 beyond the current included amount, or about
$5/month on the paid Images plan. Repeated delivery of the same cached
transformation is not a new unique transformation in that month.

These are planning estimates, not a quote. Recalculate from actual export sizes,
variant count, expected traffic, and current Cloudflare pricing before launch.

## Delivery plan for the drive home

Only a passenger should work on this while the vehicle is moving.

The 16-hour goal should be a deployed, end-to-end MVP with a representative
batch—not a fully curated 423 GB archive. Upload time alone depends on the
connection:

```text
423 GB at 20 Mbps upload  ≈ 47 hours minimum
423 GB at 100 Mbps upload ≈ 9.4 hours minimum
40 GB at 20 Mbps upload   ≈ 4.4 hours minimum
```

Protocol overhead and retries make real times longer.

### Checkpoint 1 — foundation (hours 0–2)

- [ ] Initialize Git and the Nuxt 4 project from the Nuxt UI dashboard template.
- [ ] Add linting, formatting, type checking, and test commands.
- [ ] Create Cloudflare development and production configuration.
- [ ] Create D1 migrations for albums, photos, tags, aliases, joins, and batches.
- [ ] Add local seed data for AirVenture 2026.

Exit condition: the app runs locally, migrations apply, and seeded gallery and
admin routes render.

### Checkpoint 2 — public gallery (hours 2–5)

- [ ] Build album, day, tag, photo, grid, and lightbox pages.
- [ ] Add cursor pagination and published-only queries.
- [ ] Add responsive image URL generation and loading placeholders.
- [ ] Add metadata, Open Graph cards, sitemap, keyboard navigation, and mobile
      layout.

Exit condition: seeded photos can be browsed by album, day, and tag on desktop
and mobile.

### Checkpoint 3 — admin and metadata (hours 5–8)

- [ ] Adapt the dashboard template to albums, photos, tags, and batches.
- [ ] Add album CRUD, tag aliases/merge, photo edit, and bulk operations.
- [ ] Add metadata extraction and normalization with fixtures from the Sony.
- [ ] Add assumed-timezone and duplicate warnings.

Exit condition: an authenticated admin can organize fixture photos without
editing the database.

### Checkpoint 4 — reliable upload (hours 8–12)

- [ ] Implement reservation, direct R2 upload, completion, and verification.
- [ ] Add concurrency limits, per-file retry, pause, and IndexedDB batch
      recovery.
- [ ] Add per-file status and a batch review/publish step.
- [ ] Test a dropped connection and a browser reload mid-batch.

Exit condition: a 50–100 image representative batch survives interruption and
can be published.

### Checkpoint 5 — deploy and harden (hours 12–16)

- [ ] Deploy Nuxt, bind D1/R2, configure R2 CORS and Images transformations.
- [ ] Configure Access for admin UI and admin API.
- [ ] Validate Access JWTs in the application.
- [ ] Run unit, integration, accessibility, and Playwright smoke tests.
- [ ] Verify phone layout, color, orientation, metadata privacy, cache headers,
      and social sharing.
- [ ] Document backup/restore, import, rollback, and deployment.

Exit condition: the public URL works, Ben can upload a new batch, private
metadata stays private, and a fresh developer can follow the README.

## Proposed repository layout

```text
app/
  components/
    admin/
    gallery/
  layouts/
  pages/
    admin/
    albums/
    photos/
    tags/
  composables/
server/
  api/
    admin/
    public/
  database/
    migrations/
    schema/
  services/
    albums/
    images/
    metadata/
    uploads/
  utils/
shared/
  schemas/
  types/
tests/
  fixtures/
  integration/
  e2e/
public/
nuxt.config.ts
wrangler.jsonc
```

Keep business rules in server services rather than API route files, and keep
public DTOs separate from database rows so private metadata cannot leak through
an accidental `SELECT *`.

## Acceptance criteria

The MVP is done when:

- [ ] A visitor can browse a published album by day and tag without signing in.
- [ ] Each published photo has a stable URL and responsive image variants.
- [ ] Hidden/draft records and private metadata never appear in public responses.
- [ ] Ben can sign in without an application password.
- [ ] Ben can upload at least 100 photos, close/reload the tab, reselect the
      source folder, and safely skip files already completed.
- [ ] Embedded keywords become normalized tags.
- [ ] Ben can bulk-tag, change day, hide, feature, and publish selected photos.
- [ ] Duplicate and missing-timezone warnings are visible before publishing.
- [ ] A failed file can be retried without restarting the batch.
- [ ] The representative Sony/Lightroom fixtures have correct orientation,
      capture day, color, and credit.
- [ ] Automated tests cover public visibility, tag/day queries, metadata
      normalization, upload authorization, and admin authorization.
- [ ] Production has a documented database backup and restore procedure.

## Decisions to confirm with the first photo batch

- Are the 423 GB primarily ARW masters, edited JPEGs, or a mixture?
- Does Ben already use Lightroom collections, star ratings, color labels, and
  keywords?
- Should the public site offer full-resolution downloads, web-size downloads, or
  neither?
- Should precise GPS ever be shown, or always remain private?
- Is chronological order sufficient, or does Ben need a manually curated order?
- Which identity provider/email addresses should Cloudflare Access allow?
- Is preserving RAW files in private R2 part of this project or a separate backup
  project?
- The production domain is `oshkosh.photos`; its apex custom domain is attached
  to the Cloudflare Worker.

The proposed defaults let development proceed before every answer is known:
private GPS, no original download, chronological order, Lightroom keywords
imported as tags, gallery JPEGs in R2, RAW files handled as a separate archive,
and exact-email Cloudflare Access for two administrators.

## Reference documentation

- [Nuxt 4 documentation](https://nuxt.com/docs/4.x/getting-started/introduction)
- [Nuxt deployment on Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/more-web-frameworks/nuxt/)
- [Nuxt UI dashboard template](https://github.com/nuxt-ui-templates/dashboard)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [Cloudflare R2](https://developers.cloudflare.com/r2/)
- [R2 direct and multipart uploads](https://developers.cloudflare.com/r2/objects/upload-objects/)
- [R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/)
- [Cloudflare Images](https://developers.cloudflare.com/images/)
- [Cloudflare Images binding](https://developers.cloudflare.com/images/optimization/binding/)
- [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/)

## Checkpoint 1: local foundation

The first checkpoint was implemented and verified locally before being promoted
to Cloudflare. It uses the reusable shell and accessibility patterns from the
official Nuxt UI dashboard template, Drizzle for the catalog schema, and
Wrangler's local D1/R2 emulation.

### Prerequisites

- Node.js 24 (the repository includes `.nvmrc`; Node 22 or newer is supported)
- Corepack, enabled with `corepack enable`
- pnpm 11.13.1, selected with `corepack prepare pnpm@11.13.1 --activate`
- A Chromium browser for the Playwright smoke tests

### First run

```bash
nvm use
corepack enable
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The application runs at `http://localhost:3000`. The seed is idempotent and
contains the published **EAA AirVenture Oshkosh 2026** album and the F-4U
Corsair, Aerobatics, and F-16 tags. It intentionally creates no photo records.

Wrangler stores the emulated D1 database and R2 bucket under `.wrangler/`.
`nitro-cloudflare-dev` makes the `DB` and `PHOTOS` bindings available during a
normal `pnpm dev` session. This state is local, ignored by Git, and never
contacts remote Cloudflare resources. Run `pnpm db:reset` to recreate it from
the migration and seed.

Admin authentication is bypassed only when `NODE_ENV=development`. Production
requests to `/admin/**` and `/api/admin/**` require a valid Cloudflare Access
JWT whose signature, issuer, and audience are verified by the Worker. Until an
Access application supplies the `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` Worker
bindings, these routes fail closed with `403`. Administrator email allowlists
live only in Cloudflare Access and must never be committed to the repository or
included in public photographer profiles.

### Project commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start Nuxt with locally emulated Cloudflare bindings |
| `pnpm build` | Build SSR output for a Cloudflare Worker |
| `pnpm preview` | Preview the built Worker with Wrangler |
| `pnpm lint` / `pnpm lint:fix` | Check or fix source style |
| `pnpm typecheck` | Run Nuxt and Vue TypeScript checks |
| `pnpm test` | Run Vitest unit tests |
| `pnpm test:e2e` | Run Playwright desktop and mobile smoke tests |
| `pnpm db:migrate` | Apply pending D1 migrations locally |
| `pnpm db:seed` | Idempotently seed the local catalog |
| `pnpm db:reset` | Drop and recreate all local catalog tables |
| `pnpm cf:typegen` | Generate binding types from `wrangler.jsonc` |
| `pnpm deploy:dry-run` | Validate the Worker bundle without deployment |

### Production foundation

The foundation is deployed at `https://oshkosh.photos` on the `Reed Tech`
Cloudflare account. The Worker uses the production `oshkosh-gallery-db` D1
database and private `oshkosh-gallery-photos` R2 bucket in Eastern North
America. The initial migration and idempotent AirVenture seed are applied.

The apex hostname is the canonical production host, and HTTP requests receive a
permanent redirect to HTTPS. No `www` hostname or email records are configured.
Admin routes deliberately return `403` unless Cloudflare Access supplies a
valid application JWT. The `Oshkosh Gallery Admin` Access application protects
both `/admin/**` and `/api/admin/**` with an exact-email allowlist. Those private
identifiers exist only in Cloudflare Access, while the Worker stores only the
non-sensitive team domain and application audience needed for JWT validation.

### Image credits

- Homepage hero: “Dynamic Airshow with Airplanes on Grass Field” by
  [Septimiu Lupea](https://www.pexels.com/photo/dynamic-airshow-with-airplanes-on-grass-field-33806955/)
  via Pexels, used under the [Pexels license](https://www.pexels.com/license/).
  It is atmospheric stock photography and is not represented as an Oshkosh or
  AirVenture photograph.
