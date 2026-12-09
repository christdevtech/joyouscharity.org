# Joyous Charity (`joyouscharity.org`) — Detailed Implementation Plan

**Platform:** Payload CMS `3.95.0` · Next.js `16.4.6` · React `19` · Tailwind CSS `v4` · TypeScript
**Hosting & Infrastructure:** Cloudflare Workers (`@opennextjs/cloudflare`) · Cloudflare D1 (SQLite) · Cloudflare R2 (Public & Private Buckets) · Cloudflare Email Service (`send_email`) · Cloudflare Turnstile · Cloudflare Image Transformations
**Authoritative Content Source:** [`docs/joyouscharity.WordPress.2026-12-08.xml`](./joyouscharity.WordPress.2026-12-08.xml) (verified clean: 0 script/malware matches)
**Living Progress Tracker:** [`docs/PROGRESS_REPORT.md`](./PROGRESS_REPORT.md)
**Complete Legacy Inventory & Redirect Map:** [`docs/LEGACY_CONTENT_AND_REDIRECTS.md`](./LEGACY_CONTENT_AND_REDIRECTS.md)

---

## 1. Guiding Principles & Non-Negotiable Standards

1. **Maximum Non-Technical Editability:** Every headline, navigation item, dropdown, campaign banner, donation account, form destination email, program metric, report PDF, gallery, and redirect must be editable from Payload Admin without touching code.
2. **Zero Broken Links:** Every single one of the **126+ legacy WordPress URLs** (including category-prefixed posts, `/uncategorized/*`, `/disabilitiy/` typo, percent-encoded emoji slugs, `/staff/*`, `/projects/*`, `/partners/*`, and all 9 `/?jet_download=<hash>` PDF links) must permanently redirect (`301`/`308`) to its new canonical URL.
3. **Boundary-Pushing Design & Motion:** Go far beyond standard CMS templates—use animated geometric/organic shape backgrounds, smooth choreographed block transitions, interactive fundraising progress meters, a crafted scroll-reactive Header, and a signature sculpted Footer, while staying fast on Cameroon 3G/4G networks and honoring `prefers-reduced-motion`.
4. **Interactive Zoom Lightbox Galleries Everywhere:** Every image cluster (including the **52 legacy posts** with multi-image clusters, all **8 project galleries**, page-builder gallery blocks, and `/gallery`) must open in an interactive Lightbox with smooth slide navigation, zoom/pan, keyboard & touch gestures, thumbnail strip, and captions.
5. **Bulletproof Dual-Email Forms:** Every form submission sends **two beautifully structured branded HTML (+ plain-text) emails** via Cloudflare Email Service: one confirmation to the submitter and one detailed notification (with `Reply-To`) to the CMS-configured admin email(s).
6. **Staged Subdomain Rollout:** Deploy and verify everything first on a **Cloudflare-provided subdomain** (e.g., `*.workers.dev` or staging subdomain). Only perform full DNS cutover to `joyouscharity.org` after 100% sign-off.
7. **Engineering & Security Discipline:** Follow [`.agents/skills/payload/SKILL.md`](../.agents/skills/payload/SKILL.md) and Cloudflare Workers best practices strictly:
   - Use `pnpm` for all installs, scripts, typechecks, and linting.
   - Single source of truth for types (`src/payload-types.ts` + `cloudflare-env.d.ts` via `pnpm run generate:types`).
   - Reusable components & field factories—never duplicate logic across files.
   - D1/SQLite transactions remain disabled (`transactionOptions: false`); always thread `req` into nested hook operations; guard hooks with `req.context` flags; always pass `overrideAccess: false` when passing `user` to Local API.
   - Keep `observability.enabled` and `observability.traces.enabled` set to `true` in `wrangler.jsonc`.
   - Descriptive Git commits after every completed task and update `docs/PROGRESS_REPORT.md` after every major milestone.

---

## 2. Cloudflare Architecture & Bindings Plan

**Confirmed Target Cloudflare Account:** `Michaelbellah5@gmail.com's Account` (`da1236b83cfcd90ab58933829ab4def5`)
- **Workers.dev Subdomain:** `michaelbellah5.workers.dev`
- **Initial Staging Deployment URL:** `https://joyouscharity-staging.michaelbellah5.workers.dev` *(optional custom staging host on `christdev.com`, which is already active on this account)*
- **Production Domain (Phase 6 Cutover):** `https://joyouscharity.org` & `https://www.joyouscharity.org` *(not yet a zone on this account — live WordPress site remains untouched until cutover)*
- **Verified Account Capabilities:** D1 active, R2 active, Cloudflare Email Sending active (`recipient_mode: "arbitrary"`).

```txt
Cloudflare Edge (DNS, SSL, WAF, Turnstile, Image Transformations, Bulk 301 Redirects)
        │
        ▼
Cloudflare Worker (@opennextjs/cloudflare — Next.js 16 + Payload CMS 3.95)
   ├── Binding: D1                       → Cloudflare D1 SQLite (CMS data + migrations)
   ├── Binding: R2                       → Public R2 Bucket (Media images, PDFs, field videos)
   ├── Binding: R2_PRIVATE               → Private R2 Bucket (Volunteer CVs & applicant photos — admin-only)
   ├── Binding: NEXT_INC_CACHE_R2_BUCKET → OpenNext R2 Incremental Cache (fast ISR revalidation)
   ├── Binding: WORKER_SELF_REFERENCE    → Self-reference service binding for OpenNext ISR/revalidation
   ├── Binding: EMAIL (send_email)       → Cloudflare Email Service (transactional dual emails)
   └── Binding: ASSETS                   → Static assets (.open-next/assets)
```

### Target Resource Naming Matrix (Account `da1236b83cfcd90ab58933829ab4def5`)
| Resource | Staging (`CLOUDFLARE_ENV=staging`) | Production (default) |
| :--- | :--- | :--- |
| **Worker Name** | `joyouscharity-staging` | `joyouscharity-web` |
| **URL** | `https://joyouscharity-staging.michaelbellah5.workers.dev` | `https://joyouscharity.org` / `www.joyouscharity.org` |
| **D1 Database** | `joyouscharity-db-staging` (`3bfbc22c-fc66-4b5a-bd32-4d7b8aa8bfe6`) | `joyouscharity-db` (`aca7bab1-1455-45c2-98c5-488bf16eea68`) |
| **R2 Public Bucket (`R2`)** | `joyouscharity-media-staging` | `joyouscharity-media` |
| **R2 Private Bucket (`R2_PRIVATE`)** | `joyouscharity-private-staging` | `joyouscharity-private` |
| **R2 ISR Cache (`NEXT_INC_CACHE_R2_BUCKET`)** | `joyouscharity-cache-staging` | `joyouscharity-cache` |
| **Email Sending Domain (`EMAIL`)** | `joyouscharity.org` *(graceful log-only fallback until DNS cutover)* | `joyouscharity.org` (`notifications@joyouscharity.org`) |

### Required `wrangler.jsonc` Hardening
- Replace template placeholders (`my-app`, `DATABASE_ID`) with the exact resource names/UUIDs provisioned in account `da1236b83cfcd90ab58933829ab4def5`.
- Update `compatibility_date` to current date and retain `["nodejs_compat", "global_fetch_strictly_public"]`.
- Enable structured observability:
  ```jsonc
  "observability": {
    "enabled": true,
    "traces": { "enabled": true }
  }
  ```
- Keep **`staging`** and **`production`** environments strictly isolated (separate D1 databases and R2 buckets) so staging tests never touch production data.
- Store all secrets via `wrangler secret put` (`PAYLOAD_SECRET`, `PREVIEW_SECRET`, `TURNSTILE_SECRET_KEY`, `CRON_SECRET`).
- Plan requirement: **Cloudflare Workers Paid plan (`\$5/mo`)** on account `da1236b83cfcd90ab58933829ab4def5` to accommodate Payload 3's Worker bundle size (>3 MB compressed) and CPU limits.

---

## 3. Payload CMS Data Model (D1 SQLite + R2)

### A. Globals (Edit Once → Updates Site-Wide)
| Global Slug | Purpose & Key Fields |
| :--- | :--- |
| `site-settings` | Organization name, slogan (*Let's Smile Together*), motto (*Love – Transformation – Greatness*), NGO registration number (`N°442/G. 37/C84/VOL I/SAAJP`), Light/Dark logos & favicon, primary/secondary phone (`+237 674 928 982`, `+237 652 001 944`), WhatsApp link, contact email (`info@joyouscharity.org`), Buea address + numeric lat/lng & Google Maps URL *(no SQLite `point` field)*, all 5 social URLs, GA4 ID (`G-V3XZTD8RE0`), default OG image, toggleable **Campaign Announcement Bar**, default Admin Notification Email(s). |
| `donation-settings` | All 4 verified channels editable in one screen: **PayPal** (`info@joyouscharity.org`, currency, preset amounts), **WorldRemit** (Cameroon Mobile Money guide), **MTN Mobile Money** (`Atud Clovis Tendong` / `674928982`), **Ecobank Cameroon Bank Wire** (Account, SWIFT, IBAN, Bank/Branch/RIB, Douala branch address), plus **Impact Giving Tiers** (amount + icon + tangible impact statement), optional future online gateway link, and Donation FAQ. |
| `header` | Brand display mode, top-level navigation items (with optional dropdown child links & featured program promo card), Show Search toggle, primary Donate CTA label/link. |
| `footer` | Mission blurb, structured link columns, Newsletter signup block toggle, Map card toggle, legal links (Privacy/Terms), copyright line (automatically pulling contact, socials & NGO reg from `site-settings`). |

### B. Collections (Grouped Cleanly in Admin Sidebar)

#### Group: *Content*
1. **`pages`**: Modular block-based page builder (`Hero`, `layout` blocks, `SEO` tab, `publishedAt`, `slug`, Drafts + Autosave + Live Preview).
2. **`programs`** *(migrates all 8 WP `projects` + powers **Active Fundraising Campaigns**!)*:
   - Fields: `title`, `slug`, `icon` (visual `iconField()`), `summary`, `categories` (rel → `program-categories`), `status` (`active-fundraising` | `ongoing` | `upcoming` | `completed`), **`isFundraisingOpen`** (boolean — surfaces campaign prominently in Active Fundraising showcases & Donate selector!), **`fundraisingCadence`** (`weekly` | `monthly` | `quarterly` | `yearly` | `one-time` | `ongoing`), `location`, `dateOfExecution`, `endDate` (optional campaign deadline), **`financialTarget`** (USD total budget/goal, e.g. `10000`), **`amountRaised`** (auto-updated by verified `Donations` + offline adjustments), **`donorCount`**, `presetAmounts` (custom suggested gift pills for this campaign), `heroImage` (rel → `media`), `content` (Lexical rich text), `gallery` (array of `media` with captions → renders in Zoom Lightbox!), `relatedProposal` (rel → `documents`), `relatedPosts`, `SEO` tab.
   - Enables visitors to immediately see active fundraising drives (*Yearly Back-to-School \$10,000*, *Daily Orphanage Feeding*, *Clean Water*, *Sanitary Pads*, *Agricultural Projects*, *Women & Widows Empowerment Machines*) with live progress bars and direct 1-click **Donate to This Campaign** checkout via **CamPay (`camerpay.biz`)** or manual channels!
3. **`donations`** *(NEW — Fundraising & CamPay Transaction Ledger)*:
   - Admin-only read/update access (visitors only create via verified `/api/donations/campay/initiate` or receive status check by unique reference).
   - Fields: `reference` (unique), `externalReference` (CamPay reference), `campaign` (rel → `programs`, optional for General Fund), `donorName`, `donorEmail`, `donorPhone`, `amountUsd`, `amountXaf`, `currency` (`USD` | `XAF`), `paymentMethod` (`campay-momo` | `campay-card` | `paypal` | `worldremit` | `mtn-momo-manual` | `bank-transfer` | `offline-cash`), `status` (`pending` | `completed` | `failed` | `refunded`), `isAnonymous`, `donorMessage`, `receiptSent`.
   - `afterChange` hook (guarded via `req.context` + `req` threaded): when a donation transitions to `completed`, automatically recalculates/updates the linked Campaign's `amountRaised` and `donorCount` and dispatches dual branded Donation Receipt (to Donor) + Admin Alert (to Joyous Charity) via Cloudflare Email Service!
   - Non-technical staff can also log offline/bank/MoMo/WorldRemit/cash donations directly in Payload Admin so every campaign's progress bar stays 100% accurate and transparent!
3. **`posts`** *(migrates all 57 WP `post` items)*:
   - Fields: `title`, `slug`, `excerpt`, `heroImage`, `content` (Lexical rich text **with inline `GalleryBlock` & `VideoBlock` support** so all 52 posts with image clusters render as interactive Zoom Lightbox galleries!), `categories` (rel → `categories`), `relatedProgram` (rel → `programs`), `authors` (rel → `users`), `publishedAt` (preserving original WP publish dates), `featured` toggle, `SEO` tab.
4. **`reports`** *(migrates all 9 PDF newsletters & project proposals)*:
   - Fields: `title`, `slug`, `documentType` (`newsletter` | `progress-report` | `project-proposal` | `annual-report`), `edition`, `periodLabel` (e.g., *"September 2021 – June 2022"*), `language` (`en` | `fr`), `publishedDate`, `summary`, `coverImage` (rel → `media`), `pdfFile` (rel → `documents`), `legacyDownloadHash` (for `/?jet_download=<hash>` mapping).
5. **`categories`** & **`program-categories`**: Clean nested/flat taxonomies (`Education`, `Orphanages`, `Empowerment`, `Health`, `Food & Agriculture`, `Disability Inclusion`, `Widows`, `History`, etc.).

#### Group: *People & Trust*
6. **`team-members`** *(migrates all 24 WP `staff` profiles)*:
   - Fields: `name`, `slug`, `position`, `group` (`leadership` | `coordinators` | `volunteers` | `ambassadors`), `location`, `photo` (rel → `media`), `qualifications`, `bio` (rich text), `phone` (optional/toggleable visibility), `website`, `testimonial` (quote text), `featureAsTestimonial` (boolean), `displayOrder`.
7. **`partners`** *(migrates all 4 WP `partners` + new partners)*:
   - Fields: `name`, `slug`, `logo` (rel → `media`), `website`, `description`, `partnerType`, `displayOrder`.
8. **`testimonials`**: Standalone quotes (beneficiaries, donors, partners) + option to pull featured `team-members` testimonials seamlessly.

#### Group: *Media & Files*
9. **`media`** *(R2 public bucket)*: Images + real field MP4 videos (`folders: true`, **required `alt`**, `caption`, `categoryTag` for `/gallery` aggregation, `crop: false`, `focalPoint: false` per Workers compatibility; edge-resized via Cloudflare Image Transformations).
10. **`documents`** *(R2 public bucket)*: Strictly `application/pdf` uploads for public Newsletters, Annual/Progress Reports, and Project Proposals.
11. **`application-files`** *(**`R2_PRIVATE` bucket** — Admin-Only Access)*:
    - Access Control: `read: adminOrEditor`, `create: authenticatedOrSignedFormEndpoint`, `update: adminOnly`, `delete: adminOnly`.
    - Stores Volunteer Applicant **Photos (≤5 MB)** and **CVs/Resumes (PDF/DOC/DOCX ≤5 MB)** securely outside public R2.

#### Group: *Engagement & Forms*
12. **`forms` & `form-submissions`** (`@payloadcms/plugin-form-builder` enhanced):
    - Configurable per-form **Admin Destination Email(s)**, **Admin Subject**, **Submitter Confirmation Subject & Intro**, and **Auto-Reply Toggle**.
    - Powers: **Contact Form**, **Partnership Inquiry Form**, **Newsletter Signup Form**.
13. **`volunteer-applications`** (Dedicated structured collection):
    - Supports the full Joyous Charity volunteer intake (all 23 volunteer areas + Photo & CV uploads stored in `application-files`) redesigned into a clean, motivating **3-step progressive wizard** with inline progress indicator, clear validation, and Cloudflare Turnstile.
    - Editorial workflow fields: `reviewStatus` (`new` | `reviewing` | `approved` | `waitlisted` | `archived`), `internalNotes`.
    - `afterChange` hook (on `create`) dispatches the **dual branded HTML+text emails** (Submitter Confirmation + Admin Notification with secure admin review link).

#### Group: *Site Management*
14. **`redirects`** (`@payloadcms/plugin-redirects` extended to `pages`, `programs`, `posts`, `reports`, `team-members`): CMS-editable 308 redirects with `revalidateRedirects` hook.
15. **`users`**: RBAC `roles` (`admin`, `editor`, `author`) with `saveToJWT: true`, admin-only field-level access on `roles`, `maxLoginAttempts: 5`, `lockTime`, and password reset powered by Cloudflare Email Service.

---

## 4. Boundary-Pushing Design, Motion & Header/Footer Spec

### A. Visual Design Tokens (Unified Official Identity)
- **Primary Brand:** Deep Merlot `#A20019` (hover `#7A0013`, soft tint `#FDF2F4`)
- **Secondary Brand:** Fresh Humanitarian Green `#0E7C4B` (bright accent `#16A34A`, soft tint `#ECFDF5`)
- **Warm Accent:** Sunlit Gold `#D99B26` (subtle highlights, badges, active indicators)
- **Neutrals:** Warm Ivory `#FAF8F5` surface, Crisp White `#FFFFFF` cards, Deep Ink `#18141A` headings, Slate `#4A4450` body text (all verified ≥ 4.5:1 WCAG AA contrast).
- **Typography (`next/font` — 2 self-hosted families max):**
  - Display / Headings: Expressive editorial sans/serif pairing (e.g., `Outfit` or `Fraunces` for high-impact headlines).
  - Body / UI: Clean legible humanist sans (`Plus Jakarta Sans` or `Inter`).

### B. Animated Shape Backgrounds & Block Motion System
All animations live in reusable client primitives (`src/components/motion/`) with automatic `prefers-reduced-motion` fallback and GPU-only (`transform`, `opacity`) compositing:
1. **`AnimatedShapeBackdrop`:** Reusable layered background component with preset themes (`merlot-aurora`, `emerald-waves`, `warm-mesh`, `geometric-rings`) featuring slowly drifting organic SVG blobs, soft translucent geometric rings/polygons, and subtle noise grain—used on Hero sections, Impact Counters, Donation Highlight, CTA banners, and Footer.
2. **`Reveal` & `StaggerGroup`:** IntersectionObserver/Motion-powered scroll entrance choreography (`fade-up`, `scale-in`, `slide-left/right`, staggered card cascades) wrapped around every Page Builder block so scrolling feels alive and editorial without ever blocking SSR HTML (initial content stays crawlable and readable!).
3. **`AnimatedCounter`:** Smooth count-up numbers for Impact Stats (`2018`, `95,000+` 2035 youth target, active programs, communities reached).
4. **`AnimatedProgressBar`:** Smoothly filling progress indicator on Program cards & pages when `financialTarget` and `amountRaised` are populated.
5. **Micro-Interactions:** Tactile card hover elevation with subtle border glow, magnetic/shimmer primary Donate CTA, animated tab indicator pills on category filters, smooth height-animated FAQ accordions, and instant toast feedback on one-click Bank/MoMo copy buttons.

### C. Visual Icon System (`src/lib/icons/` + `src/components/Icons/` + `IconPickerField`)
- **Single-Source-of-Truth Registry (`src/lib/icons/registry.ts`):** Curated icon sets across 3 categories:
  1. **Charity, Less-Privileged & Disability Inclusion** (30 icons incl. custom SVGs for Wheelchair/Mobility, Braille/Vision Support, Sanitary Pads/Dignity, Sewing/Vocational Machines + Lucide charity/humanitarian icons).
  2. **General Web & UI** (32 icons).
  3. **Social Media & Sharing** (8 crisp brand SVGs: Facebook, Instagram, X, LinkedIn, YouTube, WhatsApp, TikTok, Telegram).
- **Visual Admin Picker (`IconPickerField` + `iconField()`):** Searchable, category-tabbed visual grid right inside Payload Admin so non-technical editors see every icon before picking.
- **Universal Renderer & Sharing:** `<AppIcon />` renders everywhere on the frontend; `<SocialShareBar />` enables 1-click sharing of Fundraising Campaigns, Programs, and Posts across WhatsApp, Facebook, X, LinkedIn, Telegram, Email, and Copy Link.

### D. CamerPay (`https://camerpay.biz/docs/`) Payment Gateway Integration
- **Single API Base URL:** `https://camerpay.biz/api` (Sandbox vs Live controlled by the Bearer Personal Access Token `CAMERPAY_TOKEN`).
- **Endpoints (`src/app/api/donations/camerpay/`):**
  - `POST /api/donations/camerpay/initiate`: Validates Turnstile + campaign + amount (USD converted to integer XAF via `DonationSettings.camerpay.usdToXafRate`, enforcing `>= 350 XAF` when Stripe/PayPal or hosted choice is enabled), creates a `pending` record in `donations`, and calls `POST https://camerpay.biz/api/payment/initiate` returning `pay_url` (Hosted Checkout supporting **MTN MoMo, Orange Money, Visa/Mastercard via Stripe, and PayPal**).
  - `GET /api/donations/camerpay/status?ref=...`: Verifies live status against CamerPay (`GET https://camerpay.biz/api/payment/{uuid}/status`, defensively parsing both flat & nested response shapes) and returns a safe receipt summary for `/donate/thank-you`.
  - `POST /api/donations/camerpay/webhook`: Parses `application/x-www-form-urlencoded` body via `request.text()`, verifies lowercase hex **HMAC-SHA256** over `` `${uuid}|${invoice_id}|${status}|${amount}` `` against `CAMERPAY_CALLBACK_SECRET` (verified by Vitest against CamerPay's official test vector), deduplicates via `Idempotency-Key` + DB state (supporting late `recovered_from_failed=true`), re-verifies status against `/api/payment/{uuid}/status`, updates Campaign `amountRaised` + `donorCount`, and dispatches dual branded Donor Receipt + Admin Alert emails.
- **Secrets (Cloudflare Wrangler Secrets only — never in DB/Git):** `CAMERPAY_TOKEN` and `CAMERPAY_CALLBACK_SECRET`.

### E. Crafted Header & Footer
- **Header (`src/components/Header/`):**
  - Dismissible CMS **Announcement Bar** (Merlot-to-Green subtle gradient with live pulse dot for active drives).
  - **Scroll-Reactive Glassmorphic Bar:** Transparent/elevated over dark hero sections, smoothly transitioning on scroll into a frosted translucent surface (`backdrop-blur-md`) with crisp shadow and compact height.
  - **Rich Animated Mega-Dropdowns:** Hover/click dropdowns for *About* and *Programs* with icon badges, short descriptions, and a featured highlight card.
  - **Command-Palette Search (`Ctrl+K` / Search Button):** Animated modal querying Payload's unified Search collection across Pages, Programs, Posts, Reports, and Team.
  - **Mobile Excellence:** Single compact bar (<64px), smooth spring slide-out drawer with collapsible submenus, plus a sleek sticky mobile bottom quick-action bar (**Donate** + direct **WhatsApp** `wa.me/237674928982`).
- **Footer (`src/components/Footer/`):**
  - Sculpted **organic SVG wave/curve top divider** transitioning seamlessly into a deep Merlot-Charcoal canvas with gentle animated floating geometric shapes.
  - Top **Callout Strip** (quick Donate + Volunteer CTA card overlapping the top seam).
  - 4-column balanced grid: Brand Mission + NGO Registration badge + Social pill buttons · Quick Links · Programs & Resources (incl. Reports/Newsletters & Gallery) · Interactive **Buea Office Contact & Map Card** (clean styled card with coordinates, tap-to-open Google Maps, tap-to-call, tap-to-WhatsApp — permanently replacing the broken blank iframe).
  - Embedded **Newsletter Signup** bar with Turnstile + instant confirmation email.

---

## 5. Flagship Interactive Zoom Lightbox Gallery Spec

Used seamlessly across **52+ blog posts with image clusters**, **8 project galleries**, **Page Builder `MediaGalleryBlock`**, and **`/gallery`**:

- **Reusable Components (`src/components/Gallery/`):**
  - `ClusterGallery`: Renders 2–N images in polished adaptive layouts (2-up balanced, 3-up feature+stack, 4-up grid, or 5+ bento mosaic with a crisp `+N photos` overlay tile) with smooth hover zoom and subtle caption badges.
  - `LightboxModal`: Full-viewport animated overlay (portal-rendered, focus-trapped, scroll-locked):
    - **Zoom Controls:** Toolbar with Zoom In (`+`), Zoom Out (`−`), Reset (`100%`), Fullscreen toggle, and Close (`×`). Supports **1x → 1.5x → 2x → 3x** smooth zoom via buttons, double-click/double-tap, Ctrl+scroll wheel, and two-finger pinch on touch devices.
    - **Pan When Zoomed:** Smooth pointer/touch drag panning bounded cleanly to image edges when zoomed > `1x`.
    - **Navigation:** Smooth animated slide transitions with floating Prev/Next buttons, touch swipe left/right (when at `1x`), keyboard shortcuts (`ArrowLeft`, `ArrowRight`, `Escape`, `+`, `-`, `0`), live index counter (`4 / 12`), and a **scrollable bottom thumbnail filmstrip** highlighting the active photo.
    - **Captions & Metadata:** Clean collapsible caption + alt text bar at the bottom.
    - **Video Support:** Seamlessly handles the 16 migrated field MP4 videos alongside photos inside galleries when needed.
- **Automatic Lexical Post Integration:** When migrating the 57 WordPress posts, consecutive `<img>` tags or WP/SimpLy gallery blocks are parsed into a structured Payload Lexical **`GalleryBlock`** node so editors can also reorder, add, or caption gallery images effortlessly inside any post!

---

## 6. Dual Branded Email Notification Architecture (Cloudflare Email Service)

- **Native Binding Adapter (`src/utilities/cloudflareEmailAdapter.ts`):**
  - Implements Payload's `EmailAdapter` interface using `cloudflare.env.EMAIL.send(...)` from the `send_email` binding in `wrangler.jsonc` (zero external SMTP credentials!).
  - Guarantees **both `html` and `text`** bodies on every send, structured JSON logging of `{ delivered, permanent_bounces, queued }`, and graceful error handling.
- **Branded Email Layout System (`src/utilities/emailTemplates.ts`):**
  - Responsive, email-client-safe (Gmail, Outlook, Apple Mail, Yahoo) HTML layout with:
    - Joyous Charity Merlot (`#A20019`) & Green accent header banner with organization name & slogan.
    - Clean card body with clear hierarchy, zebra-striped key-value summary table, highlighted message/quote box, and high-contrast pill CTA button.
    - Official footer with Buea address, phone/WhatsApp, website link, and NGO registration number.
  - Automatic plain-text generator producing a clean, human-readable text version for every email.
- **Dual Dispatch Matrix (Every Form Submission):**
  | Form | Email 1 → Submitter (Auto-Reply Confirmation) | Email 2 → Admin Destination(s) (Configured in CMS) |
  | :--- | :--- | :--- |
  | **Contact Form** | Warm thank-you + recap of their message + expected response time + WhatsApp link. | Executive summary table of contact details & message + `Reply-To: submitter.email` + Admin Panel link. |
  | **Volunteer Application** | Enthusiastic welcome confirmation + selected volunteer area + application reference ID + next steps. | Complete applicant profile card (location, qualifications, area, motivation, experience) + `Reply-To` + direct button to review application & private CV/photo in Payload Admin. |
  | **Partnership Inquiry** | Thank-you confirmation + recap of organization/proposal + founder/partnerships contact info. | Partnership lead alert card + `Reply-To` + Admin Panel link. |
  | **Newsletter Signup** | Welcome to Joyous Charity updates + link to latest Newsletters & Reports (`/reports`). | New subscriber notification (or optional toggleable alert) + Admin Panel link. |
  | **Admin Password Reset** | Branded reset link email generated via Payload Auth + Cloudflare Email Adapter. | N/A |

---

## 7. Phased Implementation Plan & Checklists

### <a id="phase-0"></a>Phase 0 — Account Definition, Subdomain Plan & Clean Export Prep
- [x] Export authoritative WordPress WXR XML (`docs/joyouscharity.WordPress.2026-12-08.xml`) and verify 0 malware matches.
- [x] Generate complete legacy content & 126+ URL inventory (`docs/LEGACY_CONTENT_AND_REDIRECTS.md`).
- [ ] Confirm target **Cloudflare Account(s)**, confirm Workers Paid plan (`\$5/mo`), and define staging subdomain (`*.workers.dev` or staging hostname) + D1/R2 naming convention.
- [ ] Confirm donation channels (keep 4 verified channels + optional extra gateway) and language scope (English + EN/FR PDFs vs full EN/FR CMS localization).

### <a id="phase-1"></a>Phase 1 — Core Cloudflare + Payload Foundation & Dual Email Engine
- [ ] Fix broken `./db/migrations` import in `src/payload.config.ts` → `./migrations` and wire `prodMigrations: migrations`.
- [ ] Update `wrangler.jsonc` with real resource names, current `compatibility_date`, `observability` (logs + traces), `D1`, `R2`, `R2_PRIVATE`, `NEXT_INC_CACHE_R2_BUCKET`, `WORKER_SELF_REFERENCE`, `send_email` (`EMAIL`), and isolated `staging` & `production` environments.
- [ ] Configure `open-next.config.ts` with R2 incremental cache for fast ISR revalidation.
- [ ] Install Tailwind CSS v4, Lucide icons, animation/UI helpers, and Payload plugins (`seo`, `redirects`, `search`, `form-builder`, `nested-docs`, `live-preview-react`) via `pnpm`.
- [ ] Build `cloudflareEmailAdapter.ts` and branded dual-email HTML+text template engine (`emailTemplates.ts`).
- [ ] Upgrade `Users` with RBAC (`admin`, `editor`, `author`, `saveToJWT: true`, field-level protection on `roles`) and create reusable access control helpers in `src/access/`.
- [ ] Build Globals: `SiteSettings`, `DonationSettings`, `Header`, `Footer` + Joyous Charity branded Admin Login & `BeforeDashboard` quick-action shortcuts.
- [ ] Run `pnpm run generate:types`, `pnpm lint`, `tsc --noEmit`; commit & update `docs/PROGRESS_REPORT.md`.

### <a id="phase-2"></a>Phase 2 — Collections, Private Uploads, Page Blocks, Search & 3-Layer Redirects
- [ ] Build Collections: `Pages`, `Programs`, `Posts` (with Lexical `GalleryBlock` & `VideoBlock`), `Reports`, `Categories`, `ProgramCategories`, `TeamMembers`, `Partners`, `Testimonials`, `Media`, `Documents`, `ApplicationFiles` (`R2_PRIVATE` admin-only), and `VolunteerApplications`.
- [ ] Build reusable Page Builder Block configs & field factories (`HeroBlock`, `ImpactStatsBlock`, `ProgramsGridBlock`, `ContentBlock`, `MediaGalleryBlock`, `DonationChannelsBlock`, `LatestNewsBlock`, `TeamGridBlock`, `PartnersStripBlock`, `TestimonialsBlock`, `ReportsArchiveBlock`, `FAQAccordionBlock`, `CallToActionBlock`, `FormBlock`).
- [ ] Configure `@payloadcms/plugin-search` across `pages`, `programs`, `posts`, `reports`, `team-members`.
- [ ] Configure `@payloadcms/plugin-redirects` across all public collections + Next.js `redirects.ts` + query-string middleware handler for all 9 `/?jet_download=<hash>` PDF links and percent-encoded emoji slugs.
- [ ] Configure dual-email hooks on `FormSubmissions` and `VolunteerApplications` + Cloudflare Turnstile server-side verification endpoint.
- [ ] Create D1 migration (`pnpm payload migrate:create`), run `pnpm run generate:types`, `pnpm lint`, `tsc --noEmit`; commit & update `docs/PROGRESS_REPORT.md`.

### <a id="phase-3"></a>Phase 3 — Boundary-Pushing Design System, Lightbox Galleries & Frontend Pages
- [ ] Configure Tailwind v4 Merlot/Green/Gold/Ivory design system (`globals.css`), self-hosted `next/font` typography, and Cloudflare Image Transformations loader.
- [ ] Build reusable motion & UI primitives (`AnimatedShapeBackdrop`, `Reveal`, `StaggerGroup`, `AnimatedCounter`, `AnimatedProgressBar`, `CopyFieldButton`, `WhatsAppButton`, `Breadcrumbs`, `ShareBar`).
- [ ] Build flagship **`ClusterGallery` + `LightboxModal`** (zoom `1x`–`3x`, pan, swipe, keyboard shortcuts, filmstrip, captions, video support).
- [ ] Build crafted **Header** (Announcement Bar, glassmorphic scroll bar, animated dropdowns, `Ctrl+K` search modal, mobile drawer, sticky mobile Donate/WhatsApp bar) and **Footer** (sculpted SVG wave, ambient shapes, Buea map card, newsletter form, NGO credentials).
- [ ] Build all Frontend Routes & Block Renderers:
  - `/` (Homepage), `/about` (Story, Vision, Mission, Focus Areas, UN SDGs, Partners), `/team` & `/team/[slug]` (complete Staff profiles!), `/programs` & `/programs/[slug]` (with category filter, fundraising meter & Zoom Lightbox), `/news` & `/news/[slug]` (paginated + filterable + Zoom Lightbox post galleries), `/reports` (titled EN/FR Newsletters & Proposals), `/gallery` (curated filterable photo/video gallery), `/donate` (4 verified channels with 1-click Copy + Impact Tiers + PayPal + WhatsApp confirmation), `/volunteer` (progressive 3-step form + Turnstile + private CV/Photo upload), `/contact` (Turnstile form + Buea map card), `/search`, and Smart `/not-found`.
- [ ] Add dynamic XML sitemaps, `robots.txt`, JSON-LD (`NGO`, `Article`, `BreadcrumbList`), `/api/health`, and security headers.
- [ ] Run `pnpm lint`, `tsc --noEmit`, `pnpm build`; commit & update `docs/PROGRESS_REPORT.md`.

### <a id="phase-4"></a>Phase 4 — Clean XML Migration Script & Data Seeding
- [ ] Build a clean, idempotent migration script (`scripts/migrate-wordpress-xml.ts`) parsing `docs/joyouscharity.WordPress.2026-12-08.xml`:
  - Downloads, deduplicates, and uploads actively referenced images, 9 PDFs, and 16 real field MP4s into R2 (skipping unused `revslider/*` stock bloat).
  - Parses all 57 posts: converts consecutive image clusters (52 posts!) into native Lexical `GalleryBlock` nodes, strips Elementor/WP cruft, fixes `Disabilitiy` typo, re-categorizes `/uncategorized/` posts, and preserves original `publishedAt` dates.
  - Migrates all 8 Programs (including `location`, `date-of-execution`, `financial-target`, `amount-raised`, and `project-gallery`), 24 Staff profiles (`position`, `qualifications`, `testimonial`, `photo`, `website`), 4+ Partners, 9 titled EN/FR Reports, and all 8 core Pages.
  - Imports all **126+ legacy URL redirects** (including emoji slugs and 9 `?jet_download` PDF hashes).
  - Seeds `SiteSettings`, `DonationSettings`, `Header`, `Footer`, and pre-built Contact / Partnership / Newsletter forms with configured admin notification emails.
- [ ] Execute migration against staging D1/R2, verify 100% content accuracy, commit & update `docs/PROGRESS_REPORT.md`.

### <a id="phase-5"></a>Phase 5 — Cloudflare Subdomain Deployment, Dual-Email & Redirect QA
- [ ] Deploy staging build to Cloudflare-provided subdomain (`CLOUDFLARE_ENV=staging pnpm run deploy`).
- [ ] Verify Cloudflare Email Service dual-email delivery (Submitter + Admin) on Contact, Volunteer Application (with CV/Photo in `R2_PRIVATE`), Partnership, and Newsletter forms + Admin password reset.
- [ ] Run automated **126+ Legacy URL Redirect Verification Script** against the live staging subdomain (asserting `301`/`308` → `200 OK`, zero 404s, zero redirect loops).
- [ ] Run Vitest (`pnpm run test:int`), Playwright E2E (`pnpm run test:e2e`) covering lightbox zoom/nav, form submissions, search, and mobile layouts, plus Lighthouse audits (target ≥ 90 on Mobile & Desktop).
- [ ] Stakeholder walkthrough & sign-off on the Cloudflare staging subdomain; update `docs/PROGRESS_REPORT.md`.

### <a id="phase-6"></a>Phase 6 — Full Production Cutover to `joyouscharity.org` & Handover
- [ ] Provision production D1/R2/Worker and run production migrations + content sync.
- [ ] Onboard `joyouscharity.org` onto Cloudflare Email Sending (`wrangler email sending enable joyouscharity.org`) + verify SPF, DKIM, and DMARC.
- [ ] Bind `joyouscharity.org` & `www.joyouscharity.org` to the production Cloudflare Worker and activate Edge Bulk 301 Redirects.
- [ ] Verify live HTTPS, live redirects, live PayPal/donation flows, live WhatsApp/OG link previews, and live dual email delivery.
- [ ] Submit new sitemaps in Google Search Console, enable 60-day Workers Logs 404 watch, set up weekly D1 backup export, and deliver plain-English **Non-Technical Editor Guide** + walkthrough videos.
- [ ] Final update to `docs/PROGRESS_REPORT.md` marking launch complete.
