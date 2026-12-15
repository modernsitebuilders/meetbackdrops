# MeetBackdrops — Codebase Guide for Claude

## ⚠️ BRAND VOICE — READ FIRST, DO NOT IGNORE

**MeetBackdrops is a virtual set design studio for corporate / executive video presence. It is NOT, and has NEVER BEEN, a gaming, streamer, Twitch, esports, or livestreamer brand.** The audience is corporate professionals on Zoom, Microsoft Teams, and Google Meet.

> **Brand history (read once, internalize):** This site was originally **StreamBackdrops**. It rebranded to **MeetBackdrops** in May 2026 to remove the misleading "Stream" prefix that suggested Twitch / livestreaming context and to align the domain with the actual buyer surface (Zoom, Teams, Google **Meet**). The brand pivot to B2B Studio positioning happened earlier, in April 2026 — the rename completed it.
>
> **Storage identifiers intentionally retain the old name** (do not rename them — they are not brand surfaces, and renaming breaks live URLs):
> - `assets.streambackdrops.com` — Cloudflare R2 public CDN for image webps (~1,000 URLs in production)
> - `streambackdrops-premium` — private S3 bucket for HD PNG downloads
> - `stream-backdrops-videos` — S3 bucket for video assets (referenced in vercel.json CSP)
>
> If you encounter `StreamBackdrops` in commit history, old worktrees, manifest backup files, or `Header-BACKUP.js`, that is the prior brand — do not propagate it into any new content. If you find it in *current* user-facing copy, treat that as a rebrand miss and fix it.

### Strict prohibitions for any copy, alt-text, schema, meta tags, JSON-LD, blog content, comments in code, image metadata, or any user-visible string:

- ❌ **NEVER** use: `gamer`, `gamers`, `gaming`, `Twitch`, `streamer`, `streamers`, `livestreamer`, `esports`, `OBS overlay`, `stream overlay`, `gaming stream`, `Discord stream`, or any equivalent framing.
- ❌ **NEVER** describe images, the studio, the audience, or the use case in terms of gamers, streamers, or live broadcasting as a primary use case. (A factual mention of OBS Studio or "livestreams" as one item among many in a *legal/license use-case list* is acceptable; framing the **brand** that way is not.)
- ❌ **NEVER** add `gaming`, `streamer`, `twitch`, `esports`, etc. to JSON-LD `keywords`, schema `audience`, `knowsAbout`, OG tags, or `<meta name="keywords">`.

### Required brand vocabulary (use these instead):

| Use this | Not this |
|---|---|
| Virtual backgrounds / virtual sets / designed interiors / virtual environments *(secondary)* | "virtual environments" as a primary product term — reads as VR/metaverse |
| Corporate video calls / executive video calls / professional video calls | "streaming" / "for streamers" / "executive video presence" *(too jargony)* |
| Studio-designed, 4K-upscaled, designed as sets, composed for camera, engineered for codec compression | "AI-architected" / "architected" *(business-speak — use "designed")*; "stock photos" or "free downloads" as headline framing |
| Studio / Virtual Set Design Studio / MeetBackdrops Studio | "background site", "image library" |
| Zoom, Microsoft Teams, Google Meet, Webex | "Twitch", "OBS-first", "Discord" |
| Webinars, livestreams, broadcast productions *(in license use-case lists only)* | "Gaming streams", "🎮 streaming" |

**Verb of choice**: `designed` (plain English, universally understood). Avoid `architected` as a default verb — it's business-speak. `engineered` is OK only when paired with a specific technical claim (e.g. "engineered for codec compression"). `composed` is OK in the phrase "composed for camera". `produced` is OK for studio-output framing.

**Brand identity colors (locked)**:
- Wordmark dark: `#111827`
- Gold accent (Studio tag, lockup): `#E0A82E`
- Page neutral: `#F5F5F5`
- Header copper-bronze accent (active nav, wishlist heart, wishlist badge): `#9a6a3a` — kept from the prior identity, not yet unified with the new gold; if a future task unifies the header palette, change those references too.

### Why this matters

The April 2026 brand pivot moved the site from a generic free-virtual-background framing to a B2B Studio positioning targeting corporate buyers, executive teams, and licensing customers. The May 2026 domain rename to MeetBackdrops.com completed that pivot by removing the gamer-adjacent "Stream" prefix from the brand surface. Any AI-generated content that drifts back toward gamer/streamer language — or back toward the StreamBackdrops name in user-facing copy — undoes that work and damages SEO, conversion, and brand authority. This file is your primary source.

If you're regenerating image manifests, alt-text, schema, meta tags, or any structured copy, run [image-pipeline/rewrite-manifest-copy.js](image-pipeline/rewrite-manifest-copy.js) — the templates there encode the approved voice and the MeetBackdrops brand suffix.

---

## What this site is

MeetBackdrops is a virtual set design studio producing studio-designed, 4K-upscaled environments for executive video presence on Zoom, Microsoft Teams, and Google Meet. Free sample environments are available without signup; HD Editions (2912×1632) are sold individually or in bundles at `/hd`. Brands integrate their logo into studio environments through the Branded Backgrounds offer at `/branded-backgrounds` (per-customer composites — base library images stay in the catalog; only the logo placement is exclusive to the buyer).

---

## Image Storage — R2 (NOT Cloudinary)

All images are stored on **Cloudflare R2**, served via `https://assets.streambackdrops.com`. **This subdomain intentionally retains the pre-rebrand name** — see the brand history note above. Do not migrate it without a coordinated re-upload of all ~1,000 image URLs and an update of every reference in code.

URL pattern for free webp thumbnails:
```
https://assets.streambackdrops.com/webp/{category}/{filename}.webp
```

Example: `https://assets.streambackdrops.com/webp/easter-backgrounds/easter-background-03.webp`

> **Note:** `cloudinary-urls.json` is a legacy file from a previous Cloudinary setup. It is still referenced in `pages/hd.js` as a lookup step but is effectively empty for newer categories (Easter, Spring, etc.). The fallback URL construction is what actually works. Do not add new Cloudinary logic.

Premium HD PNG files (full resolution) are in a **separate private S3 bucket** (`streambackdrops-premium`), accessed via signed URLs from `/api/hd-preview-url` and `/api/hd-s3-download`. Upload new HD PNGs with [scripts/upload-hd-to-s3.js](scripts/upload-hd-to-s3.js).

---

## Metadata — Primary Source of Truth

```
image-pipeline/final_manifest.json   ← PRIMARY (use this)
data/categoryData.js                  ← UI layer (must align with manifest)
public/data/image-metadata-complete.json  ← LEGACY (phase out)
```

**`final_manifest.json`** — Array of ~1,392 image objects:
```json
{
  "id": "art-gallery-:1",
  "slug": "art-gallery-01",
  "category": "art-galleries",
  "folder": "art-galleries",       // R2 subfolder path
  "image_webp": "art-gallery-01.webp",
  "download_png": "art-gallery-1.png",
  "title": "...",
  "description": "...",
  "alt": "...",
  "tags": [...]
}
```

> **`folder` field is the actual R2 path** — some merged categories (bookshelves, wall-shelves) split into bright/dark subfolders. Always use `folder` when constructing R2 URLs for those.

**`data/categoryData.js`** — Frontend-optimized arrays per category. Powers the `/category/[slug]` pages and `ImageGrid`. If an image is in the manifest but not here, it won't appear on the category page. Keep these in sync — both should report the same per-category counts and the same total (currently ~1,392 entries in each; run the count cross-check rather than trusting this number).

**`public/data/image-metadata-complete.json`** — Old system. Still used by `pages/hd.js` (`isHdOnly` function) to determine which images are HD-exclusive (no free version). Eventually should be replaced by an `isHD`/`hdOnly` field in the manifest.

### Adding new images

#### Storage layout (free tier)

Both webp and PNG live on R2, at different paths:

- **WebP (site grid)** → `https://assets.streambackdrops.com/webp/{folder}/{filename}.webp`
- **PNG (free download)** → `https://assets.streambackdrops.com/{filename}.png` (root level — see [lib/useImageDownload.js](lib/useImageDownload.js))

R2 credentials live in `image-pipeline/.env` (`R2_ACCESS_KEY`, `R2_SECRET_KEY`, `R2_ENDPOINT`, `R2_BUCKET`). The HD/4K PNG pipeline (uploads to `streambackdrops-premium` S3) is separate and only runs when you're producing HD editions — skip it for normal free-tier additions.

#### Filename format — critical, read first

**All image filenames use the descriptive-slug + 8-char SHA-256 hash format:**

```
{descriptive-words}-{8hexchars}.webp / .png
```

Examples: `bright-coastal-patio-umbrella-ocean-view-a1b2c3d4.webp`, `shaded-stone-5128a46e.webp`

The hash is the first 8 hex characters of the SHA-256 of the **1456×816 q82 WebP bytes**. The descriptive part comes from the image's alt text (stop-word filtered, max ~60 chars) — see `image-pipeline/build-slug-migration-map.js` for the exact recipe.

**This format was fully migrated in Wave 2 (June 2026). The old `{category}-NN` sequential format (e.g. `summer-background-39.png`) was purged from R2 and all data files. Never use it again.**

Raw Midjourney output filenames (e.g. `streambackdrops_Architectural_photography_of_a_..._{uuid}_0.png`) must be renamed to this format before or immediately after upload. They must never be used as R2 keys.

#### Workflow — the standard routine (deterministic; the pipeline decides)

**The pipeline determines category, metadata, and filename from each image. Do NOT hand-assign categories or write copy — that decision belongs to the model, from the image content.** Drop the raw Midjourney PNGs in `~/Downloads`, then run ONE command:

```bash
npm run add-images                                    # process today's batch
# or:  ./image-pipeline/run-batch.sh --date 2026-06-09   # a specific day's batch
```

That is [image-pipeline/run-batch.sh](image-pipeline/run-batch.sh), which chains these deterministic steps (each re-runnable; nothing requires editing a script per batch):

1. **Number** — `process_new_images.py --number` renames the batch's raw `streambackdrops_*.png` (selected by mtime = the batch date) to `mj-<date>-NNN.png`, stripping the Midjourney prompt text so it can't bias the category or the final name.
2. **Pipeline** — `process_new_images.py` for each numbered file: WebP-converts (1456×816 q82) + computes `hash8`; calls OpenAI vision (gpt-4o-mini, temp 0, seed 42) which **chooses the category** from the canonical list AND writes title/description/alt/tags (brand-voice validated, retried on violation); derives `slug = {descriptive-from-alt}-{hash8}`; uploads `webp/{folder}/{slug}.webp` + `{slug}.png` to R2; renames the numbered file to `{slug}.png`. Writes complete manifest entries → `process_new_images_output.json`.
3. **Merge** — `merge-batch.js` routes each entry into its category's `IMAGES_*` array in `data/categoryData.js` and appends the full manifest entry (category + copy + tags) to `final_manifest.json`. Covers every category, incl. the merged bookshelves/wall-shelves bright/dark folders.
4. **Counts** — `sync-counts.js` recomputes every `CATEGORIES[*].count` and `TOTAL_IMAGES` in `lib/categories-config.js` from the manifest (authoritative — never bump counts by hand).
5. **Sitemaps** — `npm run generate:sitemaps` rebuilds the image sitemaps from the manifest.
6. **Build** — full `npm run build` (all validators) as the gate.

When it passes: review `git diff --stat` and the run's "By category" split, then commit + push (Vercel auto-deploys `main`). **If a category call looks wrong, raise it with the human — the model's classification is the source of truth; do not silently re-bucket it.**

Notes:
- `OPENAI_API_KEY` must be in `image-pipeline/.env` (~$0.001/image).
- The mtime window keeps older un-renamed Downloads files out of the batch automatically — you never run against the whole folder.
- The pipeline can only classify into **existing** categories (the canonical list lives in `CATEGORY_GUIDE` in `process_new_images.py`). Creating a NEW category (new `IMAGES_*` array + `categoryInfo`/`folderMap` in categoryData, config entry, `getStaticPaths`, homepage/nav/footer/related, `analyticsNormalize` `CANONICAL_CATEGORIES`, sitemap-pages) is a separate manual scaffolding task; afterward, add the new slug + a one-line description to `CATEGORY_GUIDE` so the pipeline can route to it.

#### Sitemaps regenerate automatically

Three of the four sitemaps are generated by [scripts/generate-sitemaps.js](scripts/generate-sitemaps.js) from `final_manifest.json` and run as part of `npm run prebuild`:

- `public/sitemap.xml` (sitemap index)
- `public/sitemap-images.xml` (one `<url>` per category, all images nested)
- `public/sitemap-image-pages.xml` (one `<url>` per individual image page)

You don't need to touch these when adding images. To regenerate locally without a full build: `npm run generate:sitemaps`.

The fourth, **`public/sitemap-pages.xml`**, is hand-maintained — it holds priorities and lastmods for top-level pages, blog posts, category landing pages, and utility pages. Edit it directly when adding a new category, blog post, or top-level page. When adding new images to an existing category, optionally bump that category's `<lastmod>` to today.

### IndexNow — ping Bing about new pages (automated)

Sitemaps let Bing *eventually* find new pages; **IndexNow tells it immediately.** Bing Webmaster Tools flags "recently published pages were not submitted via IndexNow" if you skip this.

**Submit only NEW/changed pages — never re-sweep the whole site.** IndexNow is for announcing changes; bulk-resubmitting all ~1,000 pages repeatedly is the anti-pattern Bing Webmaster Tools flags as *"Avoid IndexNow Batch Mode … excessive server load and potential indexing delays."* (There was previously a daily cron that swept every page URL — removed June 2026 for exactly this reason. Don't reinstate it.)

**This is automated per batch via GitHub Actions** — [.github/workflows/submit-indexnow.yml](.github/workflows/submit-indexnow.yml) fires on `push` to `main` when `image-pipeline/last-batch-urls.txt` changes, and submits only that file's URLs. The `add-images` routine writes that file in step 7 ([image-pipeline/build-batch-urls.js](image-pipeline/build-batch-urls.js)): the batch's new image pages (`/category/{category}/{slug}`) plus their updated category landing pages. So pushing a batch auto-submits exactly its pages — no manual step, no daily sweep. (GitHub Actions, not Vercel cron — the site is on the Vercel **Hobby** plan, which caps cron jobs; don't add this to `vercel.json` `crons`.)

For pages that **aren't** part of an image batch (a new blog post, a new top-level page, a manually scaffolded category), submit them yourself — either click **Run workflow** on the Action (does a full sitemap sweep) or run the CLI locally after deploy:

```bash
npm run submit:indexnow:batch      # this batch's pages (--urls-file last-batch-urls.txt) — what the Action runs
npm run submit:indexnow            # full sweep of all four leaf sitemaps (use sparingly, for non-batch pages)
npm run submit:indexnow -- --urls https://meetbackdrops.com/blog/my-post   # one or a few specific pages
```

This is [scripts/submit-indexnow.js](scripts/submit-indexnow.js). Targeted forms: `--urls-file new-pages.txt` (newline-delimited absolute URLs) or `--urls a,b,c`. Use `--dry-run` to preview, `--limit N` to cap.

> **Only submit pages that are live.** Submit *after* pushing, not before — the page must exist before Bing crawls it. The push-triggered Action is safe (it fires on the commit that ships the batch). `last-batch-urls.txt` MUST stay committed — the Action reads it from the pushed commit; it's overwritten each batch (if you stack multiple batches before one push, submit the earlier ones manually). The IndexNow key file lives at `public/c558eb0813634eceb45913b9e7934dba.txt` — its filename and one-line body are both the key; never rename or edit it. There's also a manual one-URL endpoint (`/api/indexnow`) + test page (`/indexnow-test`) for spot submissions.

---

## HD System

### Files involved
- `lib/hdProducts.js` — **GENERATED single source of truth.** Exports both `HD_PRODUCTS` (the catalog) and `HD_BASE_IDS` (the upsell Set). Do not hand-edit.
- `pages/hd.js` — the HD page (`/hd`). Imports `HD_PRODUCTS as products` from `lib/hdProducts`.
- `lib/hdImages.js` — **deprecated shim** that just re-exports `HD_BASE_IDS` from `lib/hdProducts` for older imports. Safe to delete once nothing imports it.
- `scripts/generate-hd-products.js` — regenerates `lib/hdProducts.js` from `final_manifest.json` (entries with `hd: true`). Runs as part of `npm run prebuild`.
- `pages/api/hd-preview-url.js` — generates signed S3 URL for HD PNG preview.
- `pages/api/hd-s3-download.js` — serves HD PNG download.

### How HD products are defined (consolidated — single source)
HD products are the manifest entries with `hd: true` (currently 274). `scripts/generate-hd-products.js` reads those and writes `lib/hdProducts.js`, which is the one source for both the `/hd` catalog and the `HD_BASE_IDS` upsell set — so `products` and `HD_BASE_IDS` can no longer drift.

> **To add/remove an HD product:** flip the `hd` flag on the manifest entry and run `node scripts/generate-hd-products.js` (or just `npm run build`, which regenerates it in prebuild). Do NOT edit `lib/hdProducts.js`, `pages/hd.js`, or `lib/hdImages.js` by hand.
>
> **HD-only images** (no free version) are still marked by the `hdOnly` flag in `public/data/image-metadata-complete.json`, read by `isHdOnly()` in `hd.js` to show the "Exclusive" badge. (Legacy — eventually fold into the manifest.)

### HD thumbnail URL construction
```js
// In HdProductCard (pages/hd.js line ~452)
src={`https://assets.streambackdrops.com/webp/${product.category}/${product.id.replace('-hd', '')}.webp`}
```
The thumbnail webp must exist on R2 at that path. If the image doesn't exist in `data/categoryData.js` or `final_manifest.json`, the thumbnail is likely broken (image not on R2).

---

## Category System

### URL structure
- Category pages: `/category/{slug}` (e.g. `/category/easter-backgrounds`)
- Individual image pages: `/category/{slug}/{imageSlug}`

### Key config
- `lib/categories-config.js` — category slugs, names, SEO descriptions, counts, and `TOTAL_IMAGES`. **Update counts here when adding images.**
- `data/categoryData.js` — image arrays per category. Update this when adding images to a category.
- `pages/category/[slug]/index.js` — dynamic category page template.

### Merged categories
Bookshelves and Wall Shelves are "merged" categories — they combine bright/dark sub-categories into one page, using the `folder` property on each image object to route to the correct R2 subfolder.

---

## Key pages
| Page | File | Notes |
|------|------|-------|
| Homepage | `pages/index.js` | Category grid, banners |
| Category | `pages/category/[slug]/index.js` | Dynamic, ISR |
| Individual image | `pages/category/[slug]/[imageSlug].js` | Dynamic |
| HD page | `pages/hd.js` | All HD logic is self-contained here |
| Browse | `pages/browse.js` | Search/filter across all images |
| Most popular | `pages/most-popular.js` | Scored rankings |
| Blog | `pages/blog/[slug].js` | Static blog posts |

---

## Scoring / Popularity
**One score, every grid.** Category, theme, platform, collection, hub, related-image, search-browse and `/most-popular` ordering all come from `public/data/image-scores-static.json`. Where on the site a download happened doesn't matter, only how many and how recently. Rules: [lib/popularity.js](lib/popularity.js).

- **Popularity** = recency-weighted downloads: one per visitor per image per day, bots excluded, each weighted `0.5^(age_days/30)`. A download today counts 1.0, 30 days ago 0.5.
- **Tiers** (encoded into `score`, so every consumer just sorts descending):
  - **Proven**: popularity ≥ 1.0.
  - **New**: on site < 30 days and not yet proven.
  - **Stale**: everything else.
  - A new image must never rank among or below images that had their chance and didn't convert. Ties within New go newest-first.
- **`addedAt`** (YYYY-MM-DD) on every manifest entry drives the New tier; `merge-batch.js` stamps it. Pre-April-2026 images carry `2026-04-17` as an upper bound (backfilled from git history). That date is approximate, so don't quote it as a real add date.
- **Refresh**: `.github/workflows/refresh-scores.yml` runs `npm run scores:generate` (Neon → file) daily, as the last job of `sync-neon.yml` (right after the Sheets→Neon sync, see below), and commits the file, and that push redeploys. It's a bot commit to `main` every day, so `git pull --rebase` before pushing. `prebuild` runs `scores:fill-missing`, so a batch pushed between refreshes ranks as New instead of sinking.
- Capped grids (themes/collections, 48–60 slots) can fill entirely with Proven images, so New images get their exposure on the uncapped category pages.
- `/api/calculate-scores` and `/api/popular/images` just read the file. Don't reintroduce a second formula.

---

## Analytics → Neon (queryable mirror)

First-party analytics land in a **Google Sheet** (`GOOGLE_SHEET_ID`) — events queue in
Redis and `pages/api/cron/flush-analytics.js` batch-appends them (≤1,000 rows per call) — called
daily by the Vercel cron (00:00 UTC) and during the day by an external cron-job.org job. That
sheet remains the **system of record** for the existing admin dashboards. For
querying/joins we mirror it into **Neon Postgres** (same pattern as the sister sites
rightdumpster / remodelcalculators: numbered SQL migrations tracked in a `_migrations`
table, idempotent upsert-by-hash that keeps a verbatim `source_data jsonb` per row).

**Neon is kept current by a scheduled batch sync (once daily):**
1. **Daily reconciliation (primary).** `.github/workflows/sync-neon.yml` runs
   `npm run data:sync` **once daily** to pull all new Analytics/Email/Review
   rows from the Sheet into Neon and refresh tables with no live-write endpoint
   (`licensing_inquiries`). GitHub Actions, not a Vercel cron (Hobby plan caps those).
   The job is capped at `timeout-minutes` so a future slowdown fails fast and visibly
   instead of creeping back toward the hour mark that broke it in Sept 2026.
   Once daily loses no rows (the watermark picks up everything since the last run);
   Neon just lags by up to a day, and it **auto-suspends (scales to zero) between runs**.
   **Trigger:** the daily Vercel cron run of `flush-analytics` (identified by its
   `vercel-cron/1.0` user agent) dispatches the workflow via [lib/dispatchNeonSync.js](lib/dispatchNeonSync.js)
   — needs `GH_DISPATCH_TOKEN` in Vercel env (fine-grained GitHub token, this repo
   only, **Actions: Read and write**). GitHub's own `schedule` trigger fired 5–20 hours
   late here, so the workflow's 05:17 UTC schedule is only a **fallback**: its `gate`
   job skips it if a dispatched run succeeded in the last 20h. After a successful sync,
   the workflow's `scores` job calls `refresh-scores.yml` (reusable; no schedule of its own).
2. **Live dual-write (OPT-IN, off by default).** The tracking + form endpoints *can*
   write each event straight to Neon at request time via `lib/neonEvents.mjs` (the
   `@neondatabase/serverless` HTTP driver). Wired into the 5 analytics endpoints
   (`analytics`, `track-page-view`, `track-preview`, `track-video-play`,
   `track-download`) plus `save-email`, `submit-review`, and `stripe-webhook`. **This
   path is DISABLED unless `NEON_LIVE_WRITE=1`** — it was pinging Neon on every event
   and keeping the serverless compute perpetually awake. `getSql()` returns null when
   the flag is off (or `DATABASE_URL` is unset), so every call site is a safe no-op
   that never throws or blocks the response. Flip `NEON_LIVE_WRITE=1` in Vercel env to
   restore live mode (it dedups against the scheduled sync via `row_hash`, no
   double-count). (`branded-inquiry.js` is intentionally not wired yet — its own tab
   bug is being fixed separately.)

The live-write and the sync compute the **same `row_hash`** (shared recipe in
`lib/sheetRowUtils.mjs`) from byte-identical row arrays, so when a live event is later
read from the Sheet, `ON CONFLICT (row_hash) DO NOTHING` dedups it — **no double-count.**

- `lib/db.js` — `pg` `Pool` singleton + `query()` (used by the reporting scripts —
  `insights.mjs`, `gaps.mjs`, `flag-bots.mjs` — and future API routes). The **sheet
  sync does not use it**: it talks to Neon over the `@neondatabase/serverless` HTTP
  driver via `scripts/data-platform/_neon.mjs`, because a long-lived `pg` socket
  idling between Sheets reads is what used to get dropped mid-run.
- `lib/neonEvents.mjs` — live dual-write helpers (`insertAnalyticsEventSafe`,
  `insertEmailSafe`, `insertReviewSafe`); `lib/sheetRowUtils.mjs` — the shared
  `rowHash` / `parseEtTimestamp` recipe both paths use.
- `lib/migrations/db/00N_*.sql` — five mirrored tables from the sheet tabs:
  `analytics_events` (`Analytics` + `Analytics_Archive`), `email_list` (`Email List`),
  `reviews` (`Reviews`), and two separate sales-campaign lead tables —
  `branded_inquiries` (`Branded Inquiries` tab) and `licensing_inquiries`
  (`Licensing Inquiries` tab). Branded Backgrounds and Licensing are distinct
  campaigns/products, so they get distinct tables (same 11-col schema; one generic
  `syncInquiries(tab, table)` drives both). Derived caches (`PopularCache`,
  `Dashboard`) and the `Suspicious Downloads` / `OutReaches` ops tabs are NOT mirrored.
  > Caveat: `pages/api/branded-inquiry.js` writes to a `Branded Inquiries` tab that
  > does not yet exist in the sheet (a live bug), so `branded_inquiries` stays empty
  > until that tab exists; the sync tolerates the missing tab and fills it automatically.

  `007_sync_state.sql` adds a sixth table, `sync_state`, which mirrors no tab — it is
  the sync's own watermark bookkeeping (see below).
- `scripts/migrate.js` — applies pending migrations in order. The sync workflow runs
  `npm run migrate` before `npm run data:sync`, so a new migration ships with the push.
- `scripts/data-platform/sync-sheets.mjs` (+ `_sheets.mjs` / `_neon.mjs` helpers) —
  reads the tabs and upserts by `row_hash` (sha256 of the verbatim cells) with
  `ON CONFLICT (row_hash) DO NOTHING`, so re-runs only add new rows. ET timestamp
  strings are parsed best-effort into `*_at timestamptz` (DST-correct via `Intl`);
  the raw row is always preserved in `source_data`, so a parse miss loses nothing.

  **Runtime shape (rewritten Sept 2026 — the job was failing at ~1h with
  `Connection terminated unexpectedly`).** Two rules to preserve if you touch it:
  1. **Never insert row-by-row.** Rows go through `insertBatched()` in
     `_neon.mjs` — one multi-row `INSERT` per chunk (~500 rows), sized against
     Postgres's 65535 bind-parameter cap. The old per-row loop paid a network round
     trip per historical event, which is what grew the run to an hour.
  2. **The Analytics tabs are read from a watermark, not end-to-end.** `sync_state`
     records the last sheet row consumed per tab; a normal run only fetches the tail
     (plus a 50-row overlap). This is an optimization only — `row_hash` still makes a
     full re-read safe — so it self-heals: no watermark, a tab that turned out
     *shorter* than its watermark (rows hand-moved to `Analytics_Archive`), or a
     weekly periodic reconcile all fall back to a full read. Force one with
     `npm run data:sync -- --full` (or `SYNC_FULL=1`).

  The watermark is checkpointed *as chunks commit*, and no chunk runs inside a
  long-lived transaction, so a run that dies part-way keeps what it wrote and the next
  run resumes from that row rather than restarting. Statements retry with backoff;
  permanent SQLSTATEs (42/22/23/…) fail fast instead of spinning.

**Setup / usage.** `DATABASE_URL` (Neon pooled connection string) is loaded by the
npm scripts via `--env-file-if-exists=.env.local`. The optional **live dual-write** is
off by default; to turn it on in production set BOTH `NEON_LIVE_WRITE=1` and
`DATABASE_URL` in **Vercel env** (Production) — without either, the live writes safely
no-op and Neon stays current via the scheduled sync alone. For the **daily reconciliation** Action, add
`DATABASE_URL`, `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_EMAIL`, `GOOGLE_PRIVATE_KEY` as
**GitHub repo secrets**.

```bash
npm run migrate      # apply lib/migrations/db/*.sql (idempotent)
npm run data:sync    # pull sheet tabs into Neon (idempotent; re-run anytime for new rows)
```

The Analytics tabs are append-only with no natural key, which is why dedup is by
content hash, not upsert-key.

---

## SEO meta budgets (enforced)

Every page that ships to the index MUST have:
- **Title** between 20 and 65 characters (Bing/Google truncate above ~65)
- **Meta description** between 110 and 160 characters

These are enforced by [scripts/check-seo-meta.js](scripts/check-seo-meta.js), which runs as part of `npm run prebuild` and can be invoked directly with `npm run check:seo`. The script covers:

- Top-level pages in `pages/*.js` (the `<Layout title=... description=...>` props)
- `pages/privacy.js`, `pages/license.js`, `pages/terms.js` (raw `<Head>`)
- `components/Layout.js` default props (the fallback when a page omits a prop)
- All categories in `data/categoryData.js` (rendered through the `[slug]` template — name + optional `seoDescription` override)
- All blog posts in `data/blogPosts.js`
- **Every individual image page** (~1,759 — the site's largest page class), rendered through `pages/category/[slug]/[imageSlug].js`

When you add a new page, category, or blog post, the title/description will be validated automatically. If you add a new top-level page that uses `<Layout>`, also add its path to `LAYOUT_PAGES` in the script. If a page is intentionally `noindex` (utility/admin), add it to `SKIP_PAGES` or `NOINDEX_RAW_HEAD_PAGES` so the description isn't required.

### Image page titles/descriptions — built at render time, never inlined

Image page `<title>` and `<meta description>` are built by [lib/imagePageMeta.js](lib/imagePageMeta.js) (`buildImagePageTitle` / `buildImagePageDescription`), which the page imports and `check-seo-meta.js` `require`s — so the check runs the page's *actual* logic over all manifest entries instead of re-implementing it. **Never build an image page title by string-concatenating `image.title` in the page.**

The stored manifest copy cannot ship verbatim, which is why the helper exists:

- Every `title` in `final_manifest.json` already ends with `" | MeetBackdrops"` (mandated by the vision prompt in `image-pipeline/vision-full.js`). Appending the brand again in the page produced a **doubled brand on all 1,759 image pages** (rendered titles ran 76-141 chars) until this was fixed.
- ~1,076 older entries carry a templated marketing tail after an em dash (`… — Studio-Designed Background for Teams & Zoom`) from `rewrite-manifest-copy.js`. It's boilerplate repeated across a thousand pages and alone breaks the budget, so the helper keeps the descriptive head and drops the tail.
- Descriptive heads still run to ~83 chars, so the head is trimmed to a complete clause (never mid-phrase) to fit 65 with the brand suffix.
- 191 descriptions sit below the 110-char floor; the helper appends a platform tail so search engines index our copy rather than rewriting it.

All of this is **render-time only** — the manifest is not rewritten, so the pipeline's stored copy stays the single source for the image data.

**Do not add commentary to source files claiming a string is "intentionally too short/long for SEO."** Either it's within budget (and the comment is noise) or it's not (and the comment is wrong). The script is the source of truth.

---

## Common pitfalls

1. **Don't add entries to `cloudinary-urls.json`** — it's legacy. R2 images use direct URL construction.
2. **If an HD thumbnail is broken**, check if the webp exists in `final_manifest.json` AND `data/categoryData.js`. Missing from both = not on R2. Always confirm with a curl HEAD against `assets.streambackdrops.com/webp/{category}/{filename}.webp` before assuming the manifest is right — the manifest has been known to retain ghost entries pointing to deleted files.
3. **HD products are generated — don't hand-sync.** `products` and `HD_BASE_IDS` both come from generated `lib/hdProducts.js`; to change the HD set, flip `hd: true` in the manifest and run `node scripts/generate-hd-products.js`. Editing `hd.js`/`hdImages.js` by hand will be overwritten on the next build.
4. **`folder` vs `category`** — For most images they're the same. For bookshelves/wall-shelves they differ (e.g. category=`bookshelves`, folder=`bookshelves-bright`). Always use `folder` for R2 paths on those categories.
5. **`image-metadata-complete.json` is legacy** — still used for `hdOnly` detection in `hd.js`. Don't rely on it for anything new; add fields to `final_manifest.json` instead.
6. **Manifest ↔ categoryData filename naming** — the two sources must use identical filenames. Past bugs: `nature-landscape-NN.webp` (singular, on R2) vs `nature-landscapes-NN.webp` (plural, in manifest). When adding a category or rewriting filenames, cross-check both sides with a Set diff.
7. **Don't rename `assets.streambackdrops.com`, `streambackdrops-premium`, or `stream-backdrops-videos`** — they're storage identifiers retained from the prior brand. See the brand history note at the top.
8. **Tags drive collection facets — the routine generates them; don't bypass it.** The standard `npm run add-images` routine writes tags as part of the vision step, so new images surface correctly in persona/industry **collections** (facets in [lib/collections/facets.js](lib/collections/facets.js) are tag-driven). If you ever sidestep the routine and add stubs manually, they ship with **empty `tags`** (`rewrite-manifest-copy.js` does NOT write tags) and must be back-filled with `vision-full.js --slugs-file` + `merge-vision-targeted.js`. Quick check after a batch: `node -e 'const fm=require("./image-pipeline/final_manifest.json");console.log(fm.filter(e=>!e.tags||!e.tags.length).length+" entries with empty tags")'`.
9. **New category not tracked in analytics rollups** — when you add a category, add its slug to `CANONICAL_CATEGORIES` in [lib/analyticsNormalize.js](lib/analyticsNormalize.js), or its page views normalize to `null` and drop out of category rollups. Collection/persona pages are tracked separately via the `collection:<slug>` category key set in [components/Analytics.js](components/Analytics.js).

---

## Platform apps — Zoom App & Google Meet Add-on

Two video-call integrations (both on-brand: Zoom / Google Meet). **Do not surface either on the marketing site until it is approved/published** — links to unpublished/unapproved apps mislead users.

**Current state (as of 2026-06-12):**
- **Zoom App** — `pages/zoom-app/`, `lib/zoom/*`, `/api/zoom/*`. Uses Zoom OAuth; **can** apply backgrounds in-client via `setVirtualBackground`. On-site promotion = the single **"Use in Zoom"** OAuth-install button in [components/ImagePreviewModal.js](components/ImagePreviewModal.js). **Submitted to the Zoom Marketplace — awaiting approval.**
- **Google Meet Add-on** — [pages/meet-addon/index.js](pages/meet-addon/index.js), HTTP deployment `meetbackdrops-prod` (GCP project number `151425915185`), CSP framing override in `vercel.json` (`/meet-addon` block). Reuses `/api/zoom/backgrounds` + `/api/zoom/img`. **Browse + download only — Meet's SDK has NO API to set the camera background** (and custom-bg upload is Chrome-hwaccel + Workspace-admin gated). **Not yet published** to the Google Workspace Marketplace.

**Publishing the Meet add-on (requires Google review for public listing):** Google Cloud Console → **Google Workspace Marketplace SDK** (same project) → **Store Listing** (fill out) + **App Configuration** visibility, then submit the **Meet add-on Review Request form**. Public listing → Google team reviews first. Private/internal listing (your own Workspace org only) → **no review**, appears under "Internal Apps." Store Listing **requires a privacy-policy URL that covers the add-on** — so the privacy.js update below is a *pre-submission* prerequisite, not post-approval.

**Pre-submission TODO (do before submitting for review):**
- `pages/privacy.js` — add an **"App Integrations"** section: Zoom App stores Zoom OAuth access/refresh tokens in an encrypted http-only cookie ([lib/zoom/session.js](lib/zoom/session.js)), accesses no meetings/contacts; Meet Add-on accesses no Google account data, only loads the catalog + logs anonymous `meet_download` events. (`license.js` already covers Zoom/Teams/Meet generically — no change needed.)

**Post-approval TODO (only after each app is live; parity for both):**
1. **Preview modal** — add a **"Use in Google Meet"** CTA next to "Use in Zoom" in `ImagePreviewModal.js`, linking to the published Workspace Marketplace listing (NOT `/meet-addon` — that's the in-Meet iframe). Frame it as "browse in Meet"; **do not imply one-click apply parity** with Zoom (Meet can't apply the background).
2. **Apps & Integrations page** — build one promoting *both* apps (neither is linked from the main site today) + a footer/nav link.
3. **Blog mentions** — add the apps as a tip in `data/blog-content/virtual-background-setup-by-platform.js`, `zoom-teams-google.js`, `how-to-change-zoom-background-pc.js` (and job-interview / etiquette posts where it fits). Brand voice still applies; analytics `meet_download` would need adding to `DOWNLOAD_EVENTS` to count toward popularity scoring.
