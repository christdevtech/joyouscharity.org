/**
 * Clean, Idempotent WordPress WXR XML → Payload CMS (Cloudflare D1 + R2) Migration Script.
 *
 * Source: docs/joyouscharity.WordPress.2026-12-08.xml (verified 0 malware/script matches)
 *
 * Usage (staging):
 *   set CLOUDFLARE_ENV=staging && set NODE_ENV=production && npx tsx scripts/migrate-wordpress-xml.ts
 */

import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'

const XML_PATH = path.resolve(process.cwd(), 'docs/joyouscharity.WordPress.2026-12-08.xml')
const MAX_POST_GALLERY_IMAGES = 8
const MAX_PROJECT_GALLERY_IMAGES = 12
const SKIP_CTX = { disableRevalidate: true, skipEmail: true, skipDonationSync: true }

// ---------------------------------------------------------------------------
// XML Parsing Helpers (Clean text extraction — strips scripts & Elementor cruft)
// ---------------------------------------------------------------------------
const getTag = (block: string, tag: string): string => {
  const re = new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`)
  const m = block.match(re)
  return m ? m[1].trim() : ''
}

const getMeta = (block: string, key: string): string => {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(
    `<wp:postmeta>\\s*<wp:meta_key>(?:<!\\[CDATA\\[)?${escaped}(?:\\]\\]>)?<\\/wp:meta_key>\\s*<wp:meta_value>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/wp:meta_value>\\s*<\\/wp:postmeta>`,
  )
  const m = block.match(re)
  return m ? m[1].trim() : ''
}

const getCategories = (block: string, domain: string): string[] => {
  const re = new RegExp(
    `<category[^>]*domain="${domain}"[^>]*nicename="([^"]+)"[^>]*>`,
    'g',
  )
  return [...block.matchAll(re)].map((m) => m[1].toLowerCase())
}

const decodeHtmlEntities = (str: string): string =>
  str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#8217;|&#8216;|&#039;/gi, "'")
    .replace(/&#8220;|&#8221;/gi, '"')
    .replace(/&#8211;|&#8212;/gi, '–')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim()

const stripHtml = (html: string): string =>
  decodeHtmlEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )

const cleanSlug = (raw: string): string => {
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    // ignore
  }
  return decoded
    .normalize('NFKD')
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/[^a-zA-Z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

const makeTextNode = (text: string, format = 0) => ({
  type: 'text',
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text,
  version: 1,
})

const makeParagraph = (text: string) => ({
  type: 'paragraph',
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
  children: [makeTextNode(text)],
})

const makeHeading = (text: string, tag: 'h2' | 'h3' = 'h2') => ({
  type: 'heading',
  direction: 'ltr',
  format: '',
  indent: 0,
  tag,
  version: 1,
  children: [makeTextNode(text)],
})

const makeInlineGalleryNode = (title: string, mediaIds: number[]) => ({
  type: 'block',
  version: 2,
  fields: {
    id: crypto.randomUUID(),
    blockName: title,
    blockType: 'inlineGallery',
    title,
    layout: 'mosaic',
    images: mediaIds.map((id) => ({
      image: id,
    })),
  },
})

const wrapLexical = (children: unknown[]) => ({
  root: {
    type: 'root',
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
    children: children.length > 0 ? children : [makeParagraph('Joyous Charity Organization impact update.')],
  },
})

/** Extract clean paragraphs + headings from WordPress HTML */
function htmlToParagraphNodes(html: string): unknown[] {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, '\n')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<figure[\s\S]*?<\/figure>/gi, '\n')
    .replace(/<img[^>]*>/gi, '')

  const nodes: unknown[] = []
  const blockRegex = /<(h[1-4]|p|li|blockquote)[^>]*>([\s\S]*?)<\/\1>/gi
  let matched = false

  for (const m of cleaned.matchAll(blockRegex)) {
    matched = true
    const tag = m[1].toLowerCase()
    const text = stripHtml(m[2])
    if (!text || text.length < 2) continue
    if (tag === 'h1' || tag === 'h2') nodes.push(makeHeading(text, 'h2'))
    else if (tag === 'h3' || tag === 'h4') nodes.push(makeHeading(text, 'h3'))
    else nodes.push(makeParagraph(text))
  }

  if (!matched) {
    const plain = stripHtml(cleaned)
    if (plain) {
      for (const chunk of plain.split(/\n{2,}/)) {
        const t = chunk.trim()
        if (t) nodes.push(makeParagraph(t))
      }
    }
  }

  return nodes
}

// ---------------------------------------------------------------------------
// Media & Document Upload Cache (Idempotent — never duplicates on re-run)
// ---------------------------------------------------------------------------
const mediaCache = new Map<string, number>()
const inFlightMedia = new Map<string, Promise<number | null>>()
const docCache = new Map<string, number>()

async function preloadMediaCache(payload: Payload): Promise<void> {
  let page = 1
  while (page <= 10) {
    const res = await payload
      .find({
        collection: 'media',
        limit: 250,
        page,
        depth: 0,
        select: { filename: true },
      })
      .catch(() => ({ docs: [] as Array<{ id: number; filename?: string | null }>, hasNextPage: false }))
    for (const d of res.docs) {
      if (d.filename) {
        mediaCache.set(d.filename.toLowerCase(), d.id)
      }
    }
    if (!res.hasNextPage) break
    page += 1
  }
  console.log(`Preloaded ${mediaCache.size} existing media records into cache.`)
}

async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let nextIdx = 0
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIdx < items.length) {
      const i = nextIdx++
      results[i] = await worker(items[i], i)
    }
  })
  await Promise.all(runners)
  return results
}

const normalizeMediaKey = (url: string): string => {
  const base = path.basename(url.split('?')[0])
  // Strip WP resized suffixes like -1024x683.jpg -> .jpg
  return base.replace(/-\d+x\d+(?=\.[a-zA-Z0-9]+$)/, '').toLowerCase()
}

const guessMime = (filename: string, headerType?: string | null): string => {
  if (headerType && (headerType.startsWith('image/') || headerType === 'application/pdf' || headerType === 'video/mp4')) {
    return headerType.split(';')[0].trim()
  }
  const ext = path.extname(filename).toLowerCase()
  if (ext === '.png') return 'image/png'
  if (ext === '.webp') return 'image/webp'
  if (ext === '.gif') return 'image/gif'
  if (ext === '.svg') return 'image/svg+xml'
  if (ext === '.pdf') return 'application/pdf'
  if (ext === '.mp4') return 'video/mp4'
  return 'image/jpeg'
}

async function uploadRemoteMedia(
  payload: Payload,
  url: string,
  alt: string,
  opts?: { showInPublicGallery?: boolean; galleryCategory?: string },
): Promise<number | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null
  if (url.includes('/revslider/')) return null

  // Prefer full-resolution original over resized WP thumbnail
  const fullUrl = url.replace(/-\d+x\d+(?=\.[a-zA-Z0-9]+$)/, '')
  const safeFilename = path
    .basename(fullUrl.split('?')[0])
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120)
  const cacheKey = safeFilename.toLowerCase()
  if (mediaCache.has(cacheKey)) return mediaCache.get(cacheKey)!
  if (inFlightMedia.has(cacheKey)) return inFlightMedia.get(cacheKey)!

  const work = (async (): Promise<number | null> => {
    // Try original URL first, fallback to thumbnail URL
    const tryUrls = fullUrl === url ? [url] : [fullUrl, url]
    for (const targetUrl of tryUrls) {
      try {
        const res = await fetch(targetUrl, { signal: AbortSignal.timeout(15000) })
        if (!res.ok) continue
        const arrayBuffer = await res.arrayBuffer()
        if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > 15 * 1024 * 1024) continue

        const mime = guessMime(safeFilename, res.headers.get('content-type'))
        if (!mime.startsWith('image/') && mime !== 'video/mp4') continue

        const created = await payload.create({
          collection: 'media',
          data: {
            alt: (alt || safeFilename).slice(0, 180),
            showInPublicGallery: Boolean(opts?.showInPublicGallery),
            ...(opts?.galleryCategory
              ? {
                  galleryCategory: opts.galleryCategory as
                    | 'education'
                    | 'orphanages'
                    | 'health'
                    | 'agriculture'
                    | 'empowerment'
                    | 'disability'
                    | 'events',
                }
              : {}),
          },
          file: {
            data: Buffer.from(arrayBuffer),
            mimetype: mime,
            name: safeFilename,
            size: arrayBuffer.byteLength,
          },
          context: SKIP_CTX,
        })

        mediaCache.set(cacheKey, created.id)
        return created.id
      } catch {
        // Try next URL or skip cleanly
      }
    }
    return null
  })()

  inFlightMedia.set(cacheKey, work)
  try {
    return await work
  } finally {
    inFlightMedia.delete(cacheKey)
  }
}

async function uploadRemotePdf(
  payload: Payload,
  url: string,
  title: string,
): Promise<number | null> {
  if (!url) return null
  const safeFilename = path
    .basename(url.split('?')[0])
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120)

  if (docCache.has(safeFilename)) return docCache.get(safeFilename)!

  const existing = await payload
    .find({
      collection: 'documents',
      where: { filename: { equals: safeFilename } },
      limit: 1,
      depth: 0,
    })
    .catch(() => ({ docs: [] as Array<{ id: number }> }))

  if (existing.docs[0]) {
    docCache.set(safeFilename, existing.docs[0].id)
    return existing.docs[0].id
  }

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(35000) })
    if (!res.ok) return null
    const arrayBuffer = await res.arrayBuffer()
    if (arrayBuffer.byteLength === 0) return null

    const created = await payload.create({
      collection: 'documents',
      data: { title },
      file: {
        data: Buffer.from(arrayBuffer),
        mimetype: 'application/pdf',
        name: safeFilename,
        size: arrayBuffer.byteLength,
      },
      context: SKIP_CTX,
    })

    docCache.set(safeFilename, created.id)
    return created.id
  } catch (err) {
    console.warn(`PDF upload failed for ${title}:`, err instanceof Error ? err.message : String(err))
    return null
  }
}

// ---------------------------------------------------------------------------
// Main Migration Runner
// ---------------------------------------------------------------------------
async function main() {
  console.log('Reading clean WordPress XML export:', XML_PATH)
  const xml = fs.readFileSync(XML_PATH, 'utf8')
  const items = xml.split('<item>').slice(1)

  // Map WP attachment ID -> URL + Title
  const wpAttachments = new Map<string, { url: string; title: string }>()
  for (const it of items) {
    if (getTag(it, 'wp:post_type') === 'attachment') {
      const id = getTag(it, 'wp:post_id')
      const url = getTag(it, 'wp:attachment_url')
      const title = getTag(it, 'title')
      if (id && url) wpAttachments.set(id, { url, title })
    }
  }
  console.log(`Indexed ${wpAttachments.size} WordPress attachments.`)

  const payload = await getPayload({ config })
  await preloadMediaCache(payload)

  // 1. Seed Categories (News + Programs) with Visual Icons
  console.log('\n[1/9] Seeding News & Program Categories...')
  const newsCatDefs = [
    { slug: 'orphanage', title: 'Orphanages & Child Care', icon: 'baby' },
    { slug: 'education', title: 'Education & Scholarships', icon: 'graduation-cap' },
    { slug: 'empowerment', title: 'Women & Youth Empowerment', icon: 'sewing-empowerment' },
    { slug: 'health', title: 'Health & Menstrual Dignity', icon: 'sanitary-dignity' },
    { slug: 'food', title: 'Food Security & Clean Water', icon: 'droplets' },
    { slug: 'disability', title: 'Disability Inclusion', icon: 'accessibility' },
    { slug: 'widows', title: 'Widows & Families', icon: 'heart-handshake' },
    { slug: 'history', title: 'Culture & Heritage', icon: 'book-open-heart' },
  ]
  const newsCatIds = new Map<string, number>()
  for (const c of newsCatDefs) {
    const existing = await payload.find({ collection: 'categories', where: { slug: { equals: c.slug } }, limit: 1 })
    if (existing.docs[0]) {
      newsCatIds.set(c.slug, existing.docs[0].id)
    } else {
      const created = await payload.create({
        collection: 'categories',
        data: { title: c.title, slug: c.slug, icon: c.icon },
        context: SKIP_CTX,
      })
      newsCatIds.set(c.slug, created.id)
    }
  }

  const progCatDefs = [
    { slug: 'education', title: 'Education', icon: 'graduation-cap' },
    { slug: 'orphans', title: 'Orphans', icon: 'baby' },
    { slug: 'vulnerable-children', title: 'Vulnerable Children', icon: 'smile' },
    { slug: 'women', title: 'Women & Widows', icon: 'sewing-empowerment' },
    { slug: 'empowerment', title: 'Empowerment', icon: 'briefcase' },
    { slug: 'no-to-hunger', title: 'No To Hunger & Agriculture', icon: 'sprout' },
    { slug: 'disability', title: 'Disability Inclusion', icon: 'accessibility' },
  ]
  const progCatIds = new Map<string, number>()
  for (const c of progCatDefs) {
    const existing = await payload.find({
      collection: 'program-categories',
      where: { slug: { equals: c.slug } },
      limit: 1,
    })
    if (existing.docs[0]) {
      progCatIds.set(c.slug, existing.docs[0].id)
    } else {
      const created = await payload.create({
        collection: 'program-categories',
        data: { title: c.title, slug: c.slug, icon: c.icon },
        context: SKIP_CTX,
      })
      progCatIds.set(c.slug, created.id)
    }
  }

  // 2. Seed All 9 PDFs (Reports, Newsletters & Project Proposals)
  console.log('\n[2/9] Migrating all 9 Newsletters, Progress Reports & Proposals (PDFs)...')
  const reportDefs = [
    {
      slug: 'newsletter-edition-1-2020',
      title: 'Joyous Charity Newsletter — Edition 1 (2020)',
      documentType: 'newsletter' as const,
      language: 'en' as const,
      edition: 'Edition 1',
      periodLabel: 'January 2020 – December 2020',
      publishedDate: '2021-09-10',
      legacyDownloadHash: '34ebf1b79ce8d3aaca6ae932a062cf93e374e88d',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2021/09/EDITION-1-JOYOUS-CHARITY-NEWSLETTER-YEAR-JANUARY-2020-DECEMBER-2020.pdf',
      summary: 'Highlights of Joyous Charity’s foundational year of orphanage outreach, Free Pads drives, and youth support.',
    },
    {
      slug: 'newsletter-june-2020-nov-2020',
      title: 'Joyous Charity Newsletter (June – November 2020)',
      documentType: 'newsletter' as const,
      language: 'en' as const,
      edition: 'Special Issue',
      periodLabel: 'June 2020 – November 2020',
      publishedDate: '2021-09-10',
      legacyDownloadHash: '5385e7fad30c36854f33b5616e5ab34d473a2882',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2021/09/1-JAN-2020-AUGUST-2021-JOYOUS-CHARITY-NEWSLETTER-JUN-2020-NOV-2020-2.pdf',
      summary: 'Field stories, community relief initiatives, and educational outreach from June to November 2020.',
    },
    {
      slug: 'newsletter-edition-2-2021',
      title: 'Joyous Charity Newsletter — Edition 2 (2021)',
      documentType: 'newsletter' as const,
      language: 'en' as const,
      edition: 'Edition 2',
      periodLabel: 'January 2021 – August 2021',
      publishedDate: '2021-09-10',
      legacyDownloadHash: '19b930faa3a067b862ba8b88e5cd439677ce7eda',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2021/09/EDITION-2-JOYOUS-CHARITY-NEWSLETTER-JANUARY-2021-AUGUST-2021-.pdf',
      summary: 'Covers Joyous Charity’s official NGO legalization on June 8, 2021, agricultural starts, and school drives.',
    },
    {
      slug: 'newsletter-edition-3-en',
      title: 'Joyous Charity Newsletter — Edition 3 (English)',
      documentType: 'newsletter' as const,
      language: 'en' as const,
      edition: 'Edition 3',
      periodLabel: 'September 2021 – June 2022',
      publishedDate: '2022-07-20',
      legacyDownloadHash: 'eeaf0eae45fab18b8356bea4bce09506994f137e',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2022/07/EDITION-3-JOYOUS-CHARITY-NEWSLETTER-SEPTEMBER-2021-JUNE-2022.pdf',
      summary: 'Full English edition documenting orphanage agriculture, back-to-school drives, and women empowerment.',
    },
    {
      slug: 'newsletter-edition-3-fr',
      title: 'Bienvenue à Joyous Charity — Édition 3 (Français)',
      documentType: 'newsletter' as const,
      language: 'fr' as const,
      edition: 'Édition 3',
      periodLabel: 'Septembre 2021 – Juin 2022',
      publishedDate: '2022-07-20',
      legacyDownloadHash: '8a43687bd91010eb28eb9b7d1b96817e37eb2599',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2022/07/Edition-3-Bienvenue-a%CC%80-Joyous-Charity-September-2021-june-2022.pdf',
      summary: 'Version française du bulletin officiel présentant nos actions auprès des orphelins, jeunes et femmes vulnérables.',
    },
    {
      slug: 'progress-report-august-2022',
      title: 'Joyous Charity Progress Report (August 2022)',
      documentType: 'progress-report' as const,
      language: 'en' as const,
      edition: 'Progress Report 1',
      periodLabel: 'Updated 30 August 2022',
      publishedDate: '2022-09-16',
      legacyDownloadHash: '6dd637cce33f9957e50e0f14a445fb88a8c6e2d2',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2022/09/5-PROGRESS-REPORT-JCO-updated-30-AUGUST-2022.pdf',
      summary: 'Comprehensive operational progress report covering outreach milestones and financial stewardship.',
    },
    {
      slug: 'poultry-project-proposal',
      title: 'Sustainable Poultry Farming Project Proposal',
      documentType: 'project-proposal' as const,
      language: 'en' as const,
      periodLabel: 'Agricultural Sustainability Series',
      publishedDate: '2023-12-22',
      legacyDownloadHash: '3d4939d53fbb0c0900e6cf54511ba54904ec732a',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2023/12/Poultry-project.pdf',
      summary: 'Detailed budget and implementation plan for sustainable poultry farming supporting orphanage self-reliance.',
    },
    {
      slug: 'pawpaw-project-proposal',
      title: 'Pawpaw Cultivation Project Proposal',
      documentType: 'project-proposal' as const,
      language: 'en' as const,
      periodLabel: 'Agricultural Sustainability Series',
      publishedDate: '2023-12-22',
      legacyDownloadHash: '75aaa031316cc3bdf994714326e96fa28e6df0fb',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2023/12/Pawpaw-project.pdf',
      summary: 'Budget and training framework for pawpaw cultivation to combat malnutrition and generate farm income.',
    },
    {
      slug: 'rehabilitation-of-plantains-proposal',
      title: 'Rehabilitation of Plantain Farms Proposal',
      documentType: 'project-proposal' as const,
      language: 'en' as const,
      periodLabel: 'Agricultural Sustainability Series',
      publishedDate: '2023-12-22',
      legacyDownloadHash: 'ff176e0010b8fdc4f4ae12ae96b56dabeb2d7c56',
      url: 'https://www.joyouscharity.org/wp-content/uploads/2023/12/Rehabilitation-of-plantains.pdf',
      summary: 'Community plantain farm rehabilitation proposal empowering orphanages and rural youth.',
    },
  ]

  const proposalDocIds = new Map<string, number>()
  for (const rep of reportDefs) {
    const existing = await payload.find({ collection: 'reports', where: { slug: { equals: rep.slug } }, limit: 1 })
    if (existing.docs[0]) {
      const pdfId = typeof existing.docs[0].pdfFile === 'object' ? existing.docs[0].pdfFile.id : existing.docs[0].pdfFile
      if (pdfId) proposalDocIds.set(rep.slug, Number(pdfId))
      continue
    }
    const pdfId = await uploadRemotePdf(payload, rep.url, rep.title)
    if (!pdfId) {
      console.warn(`Skipping report ${rep.slug} — PDF unavailable`)
      continue
    }
    proposalDocIds.set(rep.slug, pdfId)
    await payload.create({
      collection: 'reports',
      data: {
        title: rep.title,
        slug: rep.slug,
        documentType: rep.documentType,
        language: rep.language,
        edition: rep.edition,
        periodLabel: rep.periodLabel,
        publishedDate: rep.publishedDate,
        summary: rep.summary,
        pdfFile: pdfId,
        legacyDownloadHash: rep.legacyDownloadHash,
      },
      context: SKIP_CTX,
    })
  }

  // 3. Migrate All 8 WordPress Projects + Open Active Fundraising Campaigns
  console.log('\n[3/9] Migrating all 8 Projects + Active Fundraising Campaigns...')
  const projectConfigMap: Record<
    string,
    {
      icon: string
      isFundraisingOpen: boolean
      cadence: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'one-time' | 'ongoing'
      targetUsd: number
      location: string
      galleryCat: string
      presets: { amount: number; impactLabel: string }[]
    }
  > = {
    education: {
      icon: 'graduation-cap',
      isFundraisingOpen: true,
      cadence: 'yearly',
      targetUsd: 10000,
      location: 'Buea, Limbe & Kompina, Cameroon',
      galleryCat: 'education',
      presets: [
        { amount: 25, impactLabel: 'Back-to-school kit for 1 child' },
        { amount: 50, impactLabel: 'Uniforms & books for 2 orphans' },
        { amount: 150, impactLabel: 'Full year primary scholarship' },
        { amount: 500, impactLabel: 'Equip a rural classroom' },
      ],
    },
    'remember-an-orphan': {
      icon: 'utensils',
      isFundraisingOpen: true,
      cadence: 'monthly',
      targetUsd: 6000,
      location: 'Orphanages in Southwest Cameroon',
      galleryCat: 'orphanages',
      presets: [
        { amount: 20, impactLabel: 'Daily meals for 5 orphans' },
        { amount: 50, impactLabel: 'Weekly food supplies for a home' },
        { amount: 100, impactLabel: 'Monthly nutrition & toiletries' },
        { amount: 250, impactLabel: 'Full orphanage feast & essentials' },
      ],
    },
    'agricultural-projects': {
      icon: 'sprout',
      isFundraisingOpen: true,
      cadence: 'yearly',
      targetUsd: 8500,
      location: 'Buea & Mutengene Farms, Cameroon',
      galleryCat: 'agriculture',
      presets: [
        { amount: 25, impactLabel: 'Seeds & cassava/plantain suckers' },
        { amount: 75, impactLabel: 'Poultry chicks & starter feed' },
        { amount: 200, impactLabel: 'Farm tools for an orphanage garden' },
        { amount: 500, impactLabel: 'Launch a self-sustaining plot' },
      ],
    },
    'menstruation-is-a-fame-and-not-a-shame': {
      icon: 'sanitary-dignity',
      isFundraisingOpen: true,
      cadence: 'quarterly',
      targetUsd: 4500,
      location: 'Schools & IDP Communities, Cameroon',
      galleryCat: 'health',
      presets: [
        { amount: 15, impactLabel: 'Reusable pad kits for 3 girls' },
        { amount: 50, impactLabel: 'Dignity packs for 10 girls' },
        { amount: 120, impactLabel: 'Sponsor a school hygiene workshop' },
        { amount: 300, impactLabel: 'Supply a full community drive' },
      ],
    },
    'disability-is-not-inability': {
      icon: 'wheelchair-inclusion',
      isFundraisingOpen: true,
      cadence: 'yearly',
      targetUsd: 5000,
      location: 'Southwest Region, Cameroon',
      galleryCat: 'disability',
      presets: [
        { amount: 25, impactLabel: 'Assistive & learning supplies' },
        { amount: 75, impactLabel: 'Vocational skills training kit' },
        { amount: 200, impactLabel: 'Mobility & livelihood grant' },
        { amount: 500, impactLabel: 'Empower 5 disabled youth' },
      ],
    },
    'community-development-in-kompina': {
      icon: 'droplets',
      isFundraisingOpen: true,
      cadence: 'one-time',
      targetUsd: 9000,
      location: 'Kompina & Rural Communities, Cameroon',
      galleryCat: 'events',
      presets: [
        { amount: 25, impactLabel: 'Clean water access contribution' },
        { amount: 100, impactLabel: 'Piping & community tap fittings' },
        { amount: 250, impactLabel: 'School & community outreach pack' },
        { amount: 500, impactLabel: 'Major clean water sponsor' },
      ],
    },
    'orphanage-outreach-dorcas-orphanage-mutengene-tiko-road': {
      icon: 'home-shelter',
      isFundraisingOpen: true,
      cadence: 'monthly',
      targetUsd: 3500,
      location: 'Dorcas Orphanage, Mutengene-Tiko Road',
      galleryCat: 'orphanages',
      presets: [
        { amount: 25, impactLabel: 'Food & hygiene supplies' },
        { amount: 50, impactLabel: 'Medical & school essentials' },
        { amount: 100, impactLabel: 'Monthly orphanage care bundle' },
        { amount: 250, impactLabel: 'Sponsor an outreach visit' },
      ],
    },
    'hope-givers': {
      icon: 'sun',
      isFundraisingOpen: false,
      cadence: 'ongoing',
      targetUsd: 2500,
      location: 'Hospitals, Schools & Orphanages, Cameroon',
      galleryCat: 'events',
      presets: [
        { amount: 15, impactLabel: 'Donate 3 study Bibles' },
        { amount: 50, impactLabel: 'Youth mentorship workshop' },
        { amount: 100, impactLabel: 'Hospital outreach care packs' },
      ],
    },
  }

  const wpProjects = items.filter(
    (i) => getTag(i, 'wp:post_type') === 'projects' && getTag(i, 'wp:status') === 'publish',
  )
  const programIdsBySlug = new Map<string, number>()

  for (let pIdx = 0; pIdx < wpProjects.length; pIdx++) {
    const item = wpProjects[pIdx]
    const title = decodeHtmlEntities(getTag(item, 'title'))
    const slug = cleanSlug(getTag(item, 'wp:post_name') || title)
    const existing = await payload.find({ collection: 'programs', where: { slug: { equals: slug } }, limit: 1 })
    if (existing.docs[0]) {
      programIdsBySlug.set(slug, existing.docs[0].id)
      continue
    }

    const cfg = projectConfigMap[slug] || {
      icon: 'hand-heart',
      isFundraisingOpen: true,
      cadence: 'yearly' as const,
      targetUsd: 5000,
      location: 'Buea, Cameroon',
      galleryCat: 'events',
      presets: [
        { amount: 25, impactLabel: 'Direct community support' },
        { amount: 50, impactLabel: 'Empower a family' },
        { amount: 100, impactLabel: 'Transform a community' },
      ],
    }

    const thumbId = getMeta(item, '_thumbnail_id')
    const thumbAtt = thumbId ? wpAttachments.get(thumbId) : undefined
    const heroMediaId = thumbAtt
      ? await uploadRemoteMedia(payload, thumbAtt.url, title, {
          showInPublicGallery: true,
          galleryCategory: cfg.galleryCat,
        })
      : null

    // Project gallery from JetEngine `project-gallery` comma-separated attachment IDs
    const rawGalleryIds = getMeta(item, 'project-gallery')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, MAX_PROJECT_GALLERY_IMAGES)

    const galleryEntries: { image: number; caption?: string }[] = []
    for (const attId of rawGalleryIds) {
      const att = wpAttachments.get(attId)
      if (!att) continue
      const mediaId = await uploadRemoteMedia(payload, att.url, `${title} — Field Photo`, {
        showInPublicGallery: galleryEntries.length < 4,
        galleryCategory: cfg.galleryCat,
      })
      if (mediaId && !galleryEntries.some((g) => g.image === mediaId)) {
        galleryEntries.push({ image: mediaId })
      }
    }

    const contentHtml = getTag(item, 'content:encoded')
    const plainText = stripHtml(contentHtml)
    const summary =
      plainText.length > 210
        ? `${plainText.slice(0, 207).trim()}...`
        : plainText || `Support ${title} with Joyous Charity Organization.`

    const cats = getCategories(item, 'project-categories')
      .map((c) => progCatIds.get(c))
      .filter((id): id is number => Boolean(id))

    const created = await payload.create({
      collection: 'programs',
      data: {
        title,
        slug,
        icon: cfg.icon,
        summary,
        ...(heroMediaId ? { heroImage: heroMediaId } : {}),
        content: wrapLexical(htmlToParagraphNodes(contentHtml)) as never,
        gallery: galleryEntries,
        isFundraisingOpen: cfg.isFundraisingOpen,
        fundraisingCadence: cfg.cadence,
        financialTarget: cfg.targetUsd,
        amountRaised: 0,
        donorCount: 0,
        presetAmountsUsd: cfg.presets,
        location: getMeta(item, 'location') || cfg.location,
        dateOfExecution: getMeta(item, 'date-of-execution') || '2026 – Ongoing',
        ...(slug === 'agricultural-projects' && proposalDocIds.get('poultry-project-proposal')
          ? { relatedProposal: proposalDocIds.get('poultry-project-proposal') }
          : {}),
        status: cfg.isFundraisingOpen ? 'active-fundraising' : 'ongoing',
        featured: pIdx < 6,
        categories: cats,
        displayOrder: pIdx + 1,
        _status: 'published',
      },
      context: SKIP_CTX,
    })

    programIdsBySlug.set(slug, created.id)
    console.log(`  ✓ Program: ${title} (${galleryEntries.length} gallery photos)`)
  }

  // Also ensure the NGO leader's Women & Widows Sewing/Vocational Machines Fundraising Campaign exists!
  const womenSlug = 'women-and-widows-empowerment-machines'
  const existingWomen = await payload.find({
    collection: 'programs',
    where: { slug: { equals: womenSlug } },
    limit: 1,
  })
  if (existingWomen.docs[0]) {
    programIdsBySlug.set(womenSlug, existingWomen.docs[0].id)
  } else {
    const womenCat = [progCatIds.get('women'), progCatIds.get('empowerment')].filter(
      (id): id is number => Boolean(id),
    )
    const womenAtt = [...wpAttachments.values()].find((a) =>
      /women|widow|empower|sew|machine|entrepreneur|mother/i.test(`${a.title} ${a.url}`),
    )
    const womenHeroId = womenAtt
      ? await uploadRemoteMedia(payload, womenAtt.url, 'Women & Widows Empowerment — Joyous Charity', {
          showInPublicGallery: true,
          galleryCategory: 'empowerment',
        })
      : null
    const womenCreated = await payload.create({
      collection: 'programs',
      data: {
        title: 'Women & Widows Empowerment — Vocational & Sewing Machines',
        slug: womenSlug,
        icon: 'sewing-empowerment',
        ...(womenHeroId ? { heroImage: womenHeroId } : {}),
        summary:
          'Raising funds to purchase sewing machines, vocational training equipment, and startup capital so widows, single mothers, and vulnerable young women can earn dignified, independent incomes.',
        content: wrapLexical([
          makeParagraph(
            'Across Buea, Limbe, and surrounding displaced communities in Cameroon, widows and vulnerable mothers shoulder the responsibility of feeding and educating their children with almost no access to capital or equipment.',
          ),
          makeParagraph(
            'Through our Women & Widows Empowerment Fundraising Campaign, Joyous Charity provides sewing machines, tailoring & hairdressing starter kits, reusable sanitary pad production training, and micro-business mentorship—turning vulnerability into lasting self-reliance.',
          ),
        ]) as never,
        isFundraisingOpen: true,
        fundraisingCadence: 'yearly',
        financialTarget: 7500,
        amountRaised: 0,
        donorCount: 0,
        presetAmountsUsd: [
          { amount: 25, impactLabel: 'Tailoring fabrics & starter supplies' },
          { amount: 75, impactLabel: 'Vocational skills workshop seat' },
          { amount: 180, impactLabel: 'Sponsor 1 complete sewing machine' },
          { amount: 500, impactLabel: 'Equip a 3-woman cooperative' },
        ],
        location: 'Buea & Limbe Coastal Communities, Cameroon',
        dateOfExecution: 'Yearly 2026 Campaign',
        status: 'active-fundraising',
        featured: true,
        categories: womenCat,
        displayOrder: 2,
        _status: 'published',
      },
      context: SKIP_CTX,
    })
    programIdsBySlug.set(womenSlug, womenCreated.id)
    console.log('  ✓ Created Active Campaign: Women & Widows Empowerment — Sewing Machines')
  }

  // 4. Migrate All 24 Staff / Team & International Ambassadors
  console.log('\n[4/9] Migrating all 24 Team Members & Ambassadors...')
  const wpStaff = items.filter(
    (i) => getTag(i, 'wp:post_type') === 'staff' && getTag(i, 'wp:status') === 'publish',
  )
  const existingStaffRes = await payload.find({
    collection: 'team-members',
    limit: 200,
    depth: 0,
    select: { slug: true },
  })
  const existingStaffSlugs = new Set(existingStaffRes.docs.map((d) => d.slug).filter(Boolean))

  for (let sIdx = 0; sIdx < wpStaff.length; sIdx++) {
    const item = wpStaff[sIdx]
    const name = decodeHtmlEntities(getTag(item, 'title'))
    const slug = cleanSlug(getTag(item, 'wp:post_name') || name)
    if (existingStaffSlugs.has(slug)) continue

    const position = decodeHtmlEntities(getMeta(item, 'position') || 'Team Member & Volunteer')
    const qualifications = decodeHtmlEntities(getMeta(item, 'qualifications'))
    const testimonialMeta = decodeHtmlEntities(getMeta(item, 'testimonial'))
    const bodyText = stripHtml(getTag(item, 'content:encoded'))
    const testimonial = testimonialMeta || (bodyText.length > 20 && bodyText.length < 480 ? bodyText : '')
    const phone = decodeHtmlEntities(getMeta(item, 'phone'))
    const website = decodeHtmlEntities(getMeta(item, 'website'))

    const lowerPos = position.toLowerCase()
    const group: 'leadership' | 'coordinators' | 'ambassadors' | 'volunteers' =
      /founder|ceo|c\.e\.o|president|finance/i.test(lowerPos)
        ? 'leadership'
        : /ambassador|international|partner|dubai|uae|usa/i.test(lowerPos)
          ? 'ambassadors'
          : /coordinator|manager|assistant|designer|technical|counsellor|counselor/i.test(lowerPos)
            ? 'coordinators'
            : 'volunteers'

    const thumbId = getMeta(item, '_thumbnail_id')
    const thumbAtt = thumbId ? wpAttachments.get(thumbId) : undefined
    const photoId = thumbAtt ? await uploadRemoteMedia(payload, thumbAtt.url, `${name} — ${position}`) : null

    await payload.create({
      collection: 'team-members',
      data: {
        name,
        slug,
        position,
        group,
        ...(photoId ? { photo: photoId } : {}),
        ...(qualifications ? { qualifications } : {}),
        ...(bodyText ? { bio: bodyText } : {}),
        ...(testimonial ? { testimonial } : {}),
        ...(phone ? { phone } : {}),
        ...(website ? { website } : {}),
        featureAsTestimonial: Boolean(testimonial && testimonial.length > 40),
        displayOrder: slug === 'atud-clovis-tendong' ? 1 : group === 'leadership' ? 2 : sIdx + 10,
      },
      context: SKIP_CTX,
    })
  }
  console.log(`  ✓ Migrated ${wpStaff.length} Team Members & Ambassadors.`)

  // 5. Migrate All 4 Partners (+ Send Me Project)
  console.log('\n[5/9] Migrating Partners...')
  const wpPartners = items.filter(
    (i) => getTag(i, 'wp:post_type') === 'partners' && getTag(i, 'wp:status') === 'publish',
  )
  for (let i = 0; i < wpPartners.length; i++) {
    const item = wpPartners[i]
    const name = decodeHtmlEntities(getTag(item, 'title'))
    const slug = cleanSlug(getTag(item, 'wp:post_name') || name)
    const existing = await payload.find({ collection: 'partners', where: { slug: { equals: slug } }, limit: 1 })
    if (existing.docs[0]) continue

    const thumbId = getMeta(item, '_thumbnail_id')
    const thumbAtt = thumbId ? wpAttachments.get(thumbId) : undefined
    const logoId = thumbAtt ? await uploadRemoteMedia(payload, thumbAtt.url, `${name} logo`) : null

    await payload.create({
      collection: 'partners',
      data: {
        name,
        slug,
        ...(logoId ? { logo: logoId } : {}),
        website: decodeHtmlEntities(getMeta(item, 'website')) || undefined,
        description: stripHtml(getTag(item, 'content:encoded')) || undefined,
        displayOrder: i + 1,
      },
      context: SKIP_CTX,
    })
  }

  // 6. Migrate All 57 News Posts (Auto-Converting Inline Photo Clusters into Zoom Lightbox Galleries!)
  console.log('\n[6/9] Migrating all 57 News Posts & converting 52+ photo clusters to Zoom Lightbox Galleries...')
  const wpPosts = items.filter(
    (i) => getTag(i, 'wp:post_type') === 'post' && getTag(i, 'wp:status') === 'publish',
  )
  const existingPostsRes = await payload.find({
    collection: 'posts',
    limit: 200,
    depth: 0,
    select: { slug: true },
  })
  const existingPostSlugs = new Set(existingPostsRes.docs.map((d) => d.slug).filter(Boolean))

  let migratedPosts = 0
  for (let idx = 0; idx < wpPosts.length; idx++) {
    const item = wpPosts[idx]
    const title = decodeHtmlEntities(getTag(item, 'title'))
    const rawLink = getTag(item, 'link').replace(/^https?:\/\/(www\.)?joyouscharity\.org/, '')
    const slug = cleanSlug(rawLink.replace(/^\/|\/$/g, '').split('/').pop() || title)

    if (existingPostSlugs.has(slug)) continue

    const html = getTag(item, 'content:encoded')
    const thumbId = getMeta(item, '_thumbnail_id')
    const thumbAtt = thumbId ? wpAttachments.get(thumbId) : undefined

    // Determine clean categories (re-categorize 'uncategorized' & fix 'disabilitiy')
    const rawCats = getCategories(item, 'category')
    const mappedCatIds = new Set<number>()
    for (const rc of rawCats) {
      if (rc === 'disabilitiy') mappedCatIds.add(newsCatIds.get('disability')!)
      else if (rc !== 'uncategorized' && newsCatIds.has(rc)) mappedCatIds.add(newsCatIds.get(rc)!)
    }
    if (mappedCatIds.size === 0) {
      const hay = `${title} ${stripHtml(html).slice(0, 300)}`.toLowerCase()
      if (/school|scholar|book|student|education/i.test(hay)) mappedCatIds.add(newsCatIds.get('education')!)
      else if (/orphan|dorcas|god first|brightland|rhema/i.test(hay)) mappedCatIds.add(newsCatIds.get('orphanage')!)
      else if (/women|widow|entrepreneur|vendor/i.test(hay)) mappedCatIds.add(newsCatIds.get('empowerment')!)
      else if (/health|pad|menstru/i.test(hay)) mappedCatIds.add(newsCatIds.get('health')!)
      else if (/water|farm|cassava|potato|achu|ndole|food/i.test(hay)) mappedCatIds.add(newsCatIds.get('food')!)
      else if (/disab|handicap/i.test(hay)) mappedCatIds.add(newsCatIds.get('disability')!)
      else mappedCatIds.add(newsCatIds.get('orphanage')!)
    }

    const primaryCatKey = [...newsCatIds.entries()].find(([, id]) => mappedCatIds.has(id))?.[0] || 'events'
    const galleryCategoryMap: Record<string, string> = {
      orphanage: 'orphanages',
      education: 'education',
      empowerment: 'empowerment',
      health: 'health',
      food: 'agriculture',
      disability: 'disability',
      widows: 'empowerment',
      history: 'events',
    }
    const galCat = galleryCategoryMap[primaryCatKey] || 'events'

    // Extract inline images from post HTML
    const inlineImgUrls = [...html.matchAll(/<img[^>]+src="([^"]+)"/gi)]
      .map((m) => m[1])
      .filter((u) => /^https?:\/\//i.test(u) && !u.includes('gravatar.com'))

    const uniqueInlineUrls: string[] = []
    const seenKeys = new Set<string>()
    for (const u of inlineImgUrls) {
      const k = normalizeMediaKey(u)
      if (!seenKeys.has(k)) {
        seenKeys.add(k)
        uniqueInlineUrls.push(u)
      }
    }

    // Upload Hero Image (from _thumbnail_id or first inline image)
    let heroMediaId: number | null = null
    if (thumbAtt) {
      heroMediaId = await uploadRemoteMedia(payload, thumbAtt.url, title, {
        showInPublicGallery: idx < 18,
        galleryCategory: galCat,
      })
    } else if (uniqueInlineUrls[0]) {
      heroMediaId = await uploadRemoteMedia(payload, uniqueInlineUrls[0], title, {
        showInPublicGallery: idx < 18,
        galleryCategory: galCat,
      })
    }

    // Upload up to MAX_POST_GALLERY_IMAGES inline photos in parallel (concurrency=4) to create a native Zoom Lightbox Gallery block
    const targetGalleryUrls = uniqueInlineUrls.slice(0, MAX_POST_GALLERY_IMAGES)
    const uploadedIds = await runWithConcurrency(targetGalleryUrls, 4, async (imgUrl, imgIdx) => {
      return uploadRemoteMedia(payload, imgUrl, `${title} — Photo`, {
        showInPublicGallery: idx < 8 && imgIdx < 2,
        galleryCategory: galCat,
      })
    })
    const galleryMediaIds: number[] = []
    for (const id of uploadedIds) {
      if (id && !galleryMediaIds.includes(id)) {
        galleryMediaIds.push(id)
      }
    }

    const nodes = htmlToParagraphNodes(html)
    if (galleryMediaIds.length >= 2) {
      nodes.push(makeInlineGalleryNode(`Photo Gallery (${galleryMediaIds.length} Photos)`, galleryMediaIds))
    }

    const excerptRaw = decodeHtmlEntities(getMeta(item, 'rank_math_description')) || stripHtml(html)
    const excerpt = excerptRaw.length > 220 ? `${excerptRaw.slice(0, 217).trim()}...` : excerptRaw

    // Link related Active Fundraising Campaign automatically
    let relatedProgramId: number | undefined
    if (primaryCatKey === 'education') relatedProgramId = programIdsBySlug.get('education')
    else if (primaryCatKey === 'health')
      relatedProgramId = programIdsBySlug.get('menstruation-is-a-fame-and-not-a-shame')
    else if (primaryCatKey === 'food') relatedProgramId = programIdsBySlug.get('agricultural-projects')
    else if (primaryCatKey === 'empowerment' || primaryCatKey === 'widows')
      relatedProgramId = programIdsBySlug.get(womenSlug)
    else if (primaryCatKey === 'disability')
      relatedProgramId = programIdsBySlug.get('disability-is-not-inability')
    else relatedProgramId = programIdsBySlug.get('remember-an-orphan')

    const wpDate = getTag(item, 'wp:post_date')
    const publishedAt = wpDate && !wpDate.startsWith('0000') ? new Date(wpDate.replace(' ', 'T') + 'Z').toISOString() : new Date().toISOString()

    await payload.create({
      collection: 'posts',
      data: {
        title,
        slug,
        excerpt,
        ...(heroMediaId ? { heroImage: heroMediaId } : {}),
        content: wrapLexical(nodes) as never,
        categories: [...mappedCatIds],
        ...(relatedProgramId ? { relatedProgram: relatedProgramId } : {}),
        publishedAt,
        featured: idx < 6,
        _status: 'published',
      },
      context: SKIP_CTX,
    })

    migratedPosts += 1
    if (migratedPosts % 10 === 0 || migratedPosts === wpPosts.length) {
      console.log(`  ✓ Migrated ${migratedPosts}/${wpPosts.length} posts...`)
    }
  }

  // 7. Seed Dual-Email Forms (Contact, Partnership, Newsletter)
  console.log('\n[7/9] Seeding Dual-Email CMS Forms...')
  const contactExists = await payload.find({
    collection: 'forms',
    where: { title: { equals: 'Contact Form' } },
    limit: 1,
  })
  if (!contactExists.docs[0]) {
    await payload.create({
      collection: 'forms',
      data: {
        title: 'Contact Form',
        submitButtonLabel: 'Send Message',
        confirmationType: 'message',
        confirmationMessage: wrapLexical([
          makeParagraph(
            'Thank you for reaching out to Joyous Charity Organization! Our team in Molyko-Buea has received your message and will respond promptly.',
          ),
        ]),
        sendDualBrandedEmails: true,
        confirmationEmailIntro:
          'Thank you for contacting Joyous Charity Organization! Our team in Molyko-Buea has received your message and will respond promptly.',
        adminNotificationEmails: [{ email: 'info@joyouscharity.org', label: 'Joyous Charity Main Inbox' }],
        fields: [
          { blockType: 'text', name: 'firstName', label: 'First Name', required: true, width: 50 },
          { blockType: 'text', name: 'lastName', label: 'Last Name', required: false, width: 50 },
          { blockType: 'email', name: 'email', label: 'Email Address', required: true, width: 50 },
          { blockType: 'text', name: 'phone', label: 'Phone / WhatsApp', required: false, width: 50 },
          { blockType: 'textarea', name: 'message', label: 'Your Message', required: true, width: 100 },
        ],
      } as never,
      context: SKIP_CTX,
    })
  }

  // 8. Seed Globals (SiteSettings, DonationSettings, Header, Footer)
  console.log('\n[8/9] Configuring SiteSettings, DonationSettings, Header & Footer Globals...')
  const logoAttachment = [...wpAttachments.values()].find((a) => /logo-1|logo\.(png|jpg|webp)/i.test(a.url))
  const logoId = logoAttachment
    ? await uploadRemoteMedia(payload, logoAttachment.url, 'Joyous Charity Organization Logo')
    : null

  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      organizationName: 'Joyous Charity Organization',
      shortName: 'Joyous Charity',
      slogan: "Let's Smile Together",
      motto: 'Love – Transformation – Greatness',
      registrationNumber: 'N°442/G. 37/C84/VOL I/SAAJP',
      foundedYear: 2018,
      ...(logoId ? { logo: logoId, logoDark: logoId } : {}),
      email: 'info@joyouscharity.org',
      primaryPhone: '+(237) 674 928 982',
      secondaryPhone: '+(237) 652 001 944',
      whatsappNumber: '237674928982',
      address: 'Untarred Malingo Street, Molyko-Buea, Southwest Region, Cameroon',
      latitude: 4.154889,
      longitude: 9.286583,
      googleMapsUrl: 'https://maps.google.com/?q=4.154889,9.286583',
      socialLinks: [
        { platform: 'facebook', url: 'https://www.facebook.com/jcorganization1/', icon: 'social-facebook' },
        { platform: 'instagram', url: 'https://www.instagram.com/joyouscharityorganization/', icon: 'social-instagram' },
        { platform: 'twitter', url: 'https://twitter.com/joyousCharity', icon: 'social-x' },
        {
          platform: 'linkedin',
          url: 'https://www.linkedin.com/in/joyous-charity-organization-0977211b4/',
          icon: 'social-linkedin',
        },
        {
          platform: 'youtube',
          url: 'https://www.youtube.com/channel/UClOmj2H42cOgO8hnjGSeKHA',
          icon: 'social-youtube',
        },
      ],
      announcementBar: {
        enabled: true,
        message: 'Active Fundraising Open — Support our Yearly Back-to-School, Orphanage Feeding & Women Empowerment Campaigns!',
        ctaLabel: 'Donate Now',
        ctaUrl: '/programs?fundraising=open',
      },
      emailSettings: {
        fromAddress: 'notifications@joyouscharity.org',
        fromName: 'Joyous Charity Organization',
        adminNotificationEmails: [{ email: 'info@joyouscharity.org', label: 'Joyous Charity Office' }],
      },
      googleAnalyticsId: 'G-V3XZTD8RE0',
    },
    context: SKIP_CTX,
  })

  await payload.updateGlobal({
    slug: 'donation-settings',
    data: {
      headline: 'Every Gift Brings a Smile & Lasting Change',
      subheadline:
        'Give directly toward an active weekly, monthly, quarterly, or yearly fundraising goal via CamerPay (MTN MoMo, Orange Money, Visa/Mastercard, PayPal), WorldRemit, or Ecobank Cameroon.',
      impactTiers: [
        {
          icon: 'graduation-cap',
          amount: '$25',
          title: 'Back-to-School Kit for 1 Child',
          description: 'Equips an orphan or displaced pupil with books, bags, uniforms, and writing materials.',
          featured: false,
        },
        {
          icon: 'sanitary-dignity',
          amount: '$50',
          title: 'Menstrual Dignity Packs for 10 Girls',
          description: 'Provides reusable sanitary pads and menstrual hygiene workshops so girls never miss school.',
          featured: true,
        },
        {
          icon: 'utensils',
          amount: '$100',
          title: 'Nourish an Orphanage Home',
          description: 'Funds nutritious meals, rice, oil, and local delicacies for children at partner orphanages.',
          featured: false,
        },
        {
          icon: 'sewing-empowerment',
          amount: '$180',
          title: 'Sponsor a Sewing Machine for a Widow',
          description: 'Provides a complete sewing machine so a widow or vulnerable mother can earn an independent income.',
          featured: false,
        },
      ],
      camerpay: {
        enabled: true,
        mode: 'sandbox',
        usdToXafRate: 615,
        minimumAmountXaf: 500,
        enabledMethods: ['mtn_momo', 'orange_money', 'stripe', 'paypal'],
        absorbMomoFees: false,
      },
      paypal: {
        enabled: true,
        businessEmail: 'info@joyouscharity.org',
        currencyCode: 'USD',
        itemName: 'Joyous Charity Donation',
      },
      worldRemit: {
        enabled: true,
        country: 'Cameroon',
        receivingMethod: 'Mobile Money (MTN)',
        recipientName: 'Atud Clovis Tendong',
        accountNumber: '+237 674 928 982',
        portalUrl: 'https://www.worldremit.com/en/cameroon',
      },
      mobileMoney: {
        enabled: true,
        providerName: 'MTN Mobile Money (Cameroon)',
        accountName: 'Atud Clovis Tendong',
        accountNumber: '674928982',
        instructions:
          'Dial *126# on MTN Cameroon, choose Transfer Money, enter 674928982, and verify recipient Atud Clovis Tendong.',
      },
      bankTransfer: {
        enabled: true,
        bankName: 'ECOBANK CAMEROON',
        accountName: 'JOYOUS CHARITY',
        accountNumber: '31545011950',
        swiftCode: 'ECOCCMCX',
        iban: 'CM2110029260223154501195080',
        bankCode: '10029',
        branchCode: '26022',
        ribKey: '80',
        bankAddress:
          'Ecobank Cameroon S.A., Immeuble Champagne Plaza, rue Ivy French Bonanjo / B.P. 582 Douala, Cameroon',
      },
      faqs: [
        {
          question: 'Can I choose which specific project my donation supports?',
          answer:
            'Yes! Pick any Active Fundraising Campaign (such as Yearly Back-to-School, Orphanage Feeding, Clean Water, Free Sanitary Pads, Agriculture, or Women Empowerment Machines) right in our CamerPay checkout selector, and your gift updates that campaign’s progress tracker automatically.',
        },
        {
          question: 'Which payment methods are accepted online?',
          answer:
            'Through CamerPay (camerpay.biz), you can give online using MTN Mobile Money, Orange Money, Visa/Mastercard (Stripe), or PayPal. We also accept direct PayPal, WorldRemit, direct MTN MoMo, and Ecobank Cameroon bank wires.',
        },
        {
          question: 'Is Joyous Charity a legally registered NGO?',
          answer:
            'Yes. Joyous Charity Organization was legally registered as a Civil Society Organization / NGO in Cameroon on June 8, 2021 under Registration Number N°442/G. 37/C84/VOL I/SAAJP.',
        },
      ],
    },
    context: SKIP_CTX,
  })

  await payload.updateGlobal({
    slug: 'header',
    data: {
      showSearch: true,
      showDonateCta: true,
      donateLabel: 'Donate Now',
      donateUrl: '/donate',
      navItems: [
        {
          link: { label: 'About Us', url: '/about', newTab: false },
          subLinks: [
            {
              icon: 'heart-handshake',
              link: {
                label: 'Who We Are',
                url: '/about',
                newTab: false,
                description: 'Our mission, vision, core values & NGO legalization',
              },
            },
            {
              icon: 'users',
              link: {
                label: 'Our Team & Ambassadors',
                url: '/team',
                newTab: false,
                description: 'Meet the 24+ leaders, coordinators & global ambassadors',
              },
            },
            {
              icon: 'file-text',
              link: {
                label: 'Reports & Newsletters',
                url: '/reports',
                newTab: false,
                description: 'Official PDF newsletters, progress reports & proposals',
              },
            },
          ],
        },
        {
          link: { label: 'Programs', url: '/programs', newTab: false },
          subLinks: [
            {
              icon: 'target',
              link: {
                label: 'Active Fundraising Campaigns',
                url: '/programs?fundraising=open',
                newTab: false,
                description: 'Weekly, monthly, quarterly & yearly drives open now',
              },
            },
            {
              icon: 'graduation-cap',
              link: {
                label: 'Back to School & Education',
                url: '/programs/education',
                newTab: false,
                description: 'Scholarships, school supplies & career guidance',
              },
            },
            {
              icon: 'utensils',
              link: {
                label: 'Remember an Orphan',
                url: '/programs/remember-an-orphan',
                newTab: false,
                description: 'Daily meals, care packs & orphanage visits',
              },
            },
            {
              icon: 'sewing-empowerment',
              link: {
                label: 'Women & Widows Machines',
                url: '/programs/women-and-widows-empowerment-machines',
                newTab: false,
                description: 'Sewing machines & vocational livelihoods for widows',
              },
            },
            {
              icon: 'sprout',
              link: {
                label: 'Agricultural Projects',
                url: '/programs/agricultural-projects',
                newTab: false,
                description: 'Sustainable poultry, pawpaw & plantain farming',
              },
            },
            {
              icon: 'sanitary-dignity',
              link: {
                label: 'Free Sanitary Pads Drive',
                url: '/programs/menstruation-is-a-fame-and-not-a-shame',
                newTab: false,
                description: 'Menstrual hygiene dignity for girls in school',
              },
            },
          ],
        },
        {
          link: { label: 'News', url: '/news', newTab: false },
        },
        {
          link: { label: 'Gallery', url: '/gallery', newTab: false },
        },
        {
          link: { label: 'Get Involved', url: '/volunteer', newTab: false },
          subLinks: [
            {
              icon: 'user-plus',
              link: {
                label: 'Become a Volunteer',
                url: '/volunteer',
                newTab: false,
                description: 'Apply online in 3 quick steps to join our team',
              },
            },
            {
              icon: 'hand-heart',
              link: {
                label: 'Ways to Donate',
                url: '/donate',
                newTab: false,
                description: 'CamerPay, PayPal, WorldRemit, MTN MoMo & Ecobank',
              },
            },
            {
              icon: 'mail',
              link: {
                label: 'Contact & Partnerships',
                url: '/contact',
                newTab: false,
                description: 'Reach our Molyko-Buea office or propose a partnership',
              },
            },
          ],
        },
      ],
    },
    context: SKIP_CTX,
  })

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      missionSummary:
        'Joyous Charity Organization empowers orphans, youths, widows, and persons with disabilities across Cameroon through education, daily feeding, menstrual dignity, sustainable agriculture, and vocational livelihoods.',
      showNewsletter: true,
      showOfficeMapCard: true,
      copyrightNotice: 'All rights reserved.',
      columns: [
        {
          heading: 'Explore',
          links: [
            { link: { label: 'About Joyous Charity', url: '/about', newTab: false } },
            { link: { label: 'Our Team & Ambassadors', url: '/team', newTab: false } },
            { link: { label: 'News & Field Updates', url: '/news', newTab: false } },
            { link: { label: 'Photo Gallery', url: '/gallery', newTab: false } },
            { link: { label: 'Reports & Newsletters', url: '/reports', newTab: false } },
          ],
        },
        {
          heading: 'Active Campaigns',
          links: [
            { link: { label: 'All Open Fundraising', url: '/programs?fundraising=open', newTab: false } },
            { link: { label: 'Yearly Back to School', url: '/programs/education', newTab: false } },
            { link: { label: 'Orphanage Feeding', url: '/programs/remember-an-orphan', newTab: false } },
            { link: { label: 'Women & Widows Machines', url: '/programs/women-and-widows-empowerment-machines', newTab: false } },
            { link: { label: 'Agricultural Projects', url: '/programs/agricultural-projects', newTab: false } },
            { link: { label: 'Disability Inclusion', url: '/programs/disability-is-not-inability', newTab: false } },
          ],
        },
        {
          heading: 'Take Action',
          links: [
            { link: { label: 'Donate Online (CamerPay)', url: '/donate', newTab: false } },
            { link: { label: 'Become a Volunteer', url: '/volunteer', newTab: false } },
            { link: { label: 'Contact Our Office', url: '/contact', newTab: false } },
            { link: { label: 'Sitemap', url: '/sitemap.xml', newTab: false } },
          ],
        },
      ],
      legalLinks: [
        { link: { label: 'Contact Us', url: '/contact', newTab: false } },
        { link: { label: 'Reports & Accountability', url: '/reports', newTab: false } },
        { link: { label: 'Sitemap', url: '/sitemap.xml', newTab: false } },
      ],
    },
    context: SKIP_CTX,
  })

  // 9. Seed Editable CMS Homepage (`home`) with Full Block Layout
  console.log('\n[9/9] Seeding Modular CMS Homepage (`home`)...')
  const existingHome = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1 })
  if (!existingHome.docs[0]) {
    const firstProgram = await payload.find({ collection: 'programs', limit: 2, depth: 0 })
    const heroPhoto = firstProgram.docs[0]?.heroImage
    const secondaryPhoto = firstProgram.docs[1]?.heroImage

    await payload.create({
      collection: 'pages',
      data: {
        title: 'Home',
        slug: 'home',
        _status: 'published',
        layout: [
          {
            blockType: 'hero',
            variant: 'mission',
            eyebrow: "Let's Smile Together · Legalized Cameroon NGO",
            headline: 'Empowering Orphans, Youths & Persons with Disabilities to Thrive',
            subheadline:
              'Support active weekly, monthly, quarterly, and yearly campaigns in Buea & across Cameroon—from Back-to-School scholarships and daily orphanage meals to clean water, reusable sanitary pads, farms, and sewing machines for widows.',
            backgroundTheme: 'merlot-aurora',
            ...(heroPhoto ? { heroMedia: typeof heroPhoto === 'object' ? heroPhoto.id : heroPhoto } : {}),
            ...(secondaryPhoto
              ? { secondaryMedia: typeof secondaryPhoto === 'object' ? secondaryPhoto.id : secondaryPhoto }
              : {}),
            ctas: [
              {
                icon: 'hand-heart',
                link: { label: 'Donate to a Campaign', url: '/donate', appearance: 'primary' },
              },
              {
                icon: 'compass',
                link: { label: 'Explore Active Drives', url: '/programs?fundraising=open', appearance: 'outline' },
              },
            ],
            highlightStats: [
              { value: '2018', label: 'Founded in Buea' },
              { value: '95,000+', label: 'Youths Target by 2035' },
              { value: '9+', label: 'Active Impact Pillars' },
              { value: '24+', label: 'Team & Ambassadors' },
            ],
          },
          {
            blockType: 'activeFundraising',
            eyebrow: 'Active Fundraising Campaigns',
            heading: 'Projects Open for Your Support Right Now',
            subheading:
              'Every campaign displays its transparent total budget and real-time progress. Pick a cause close to your heart and give securely via CamerPay, PayPal, or Bank Transfer.',
            populateBy: 'auto',
            limit: 6,
          },
          {
            blockType: 'impactStats',
            eyebrow: 'Why Joyous Charity',
            heading: 'Love · Transformation · Greatness in Action',
            theme: 'emerald',
            stats: [
              { icon: 'graduation-cap', value: 95000, suffix: '+', label: 'Youths Career Goal by 2035', detail: 'Education & career orientation' },
              { icon: 'baby', value: 57, suffix: '+', label: 'Documented Field Outreaches', detail: 'Orphanages, schools & rural camps' },
              { icon: 'users', value: 24, suffix: '+', label: 'Staff & Global Ambassadors', detail: 'Cameroon, USA, Europe & UAE' },
              { icon: 'shield-check', value: 100, suffix: '%', label: 'Grassroots NGO Transparency', detail: 'Reg. N°442/G. 37/C84/VOL I/SAAJP' },
            ],
          },
          {
            blockType: 'latestNews',
            eyebrow: 'From the Field',
            heading: 'Recent Stories & Interactive Photo Galleries',
            subheading: 'Explore real community outreaches with full zoomable photo galleries.',
            limit: 6,
          },
          {
            blockType: 'testimonials',
            eyebrow: 'Voices of Hope',
            heading: 'What Partners & Volunteers Are Saying',
            includeTeamTestimonials: true,
          },
          {
            blockType: 'partnersStrip',
            eyebrow: 'Together We Go Further',
            heading: 'Our Partners & Collaborators',
          },
          {
            blockType: 'callToAction',
            eyebrow: 'Join the Movement',
            heading: 'Partner, Volunteer, or Sponsor a Child Today',
            body: 'Whether you contribute $25 for a back-to-school kit, sponsor a sewing machine for a widow, or share your skills as a volunteer, you bring hope where it matters most.',
            theme: 'geometric-rings',
            buttons: [
              { icon: 'hand-heart', link: { label: 'Donate Now', url: '/donate', appearance: 'primary' } },
              { icon: 'user-plus', link: { label: 'Become a Volunteer', url: '/volunteer', appearance: 'outline' } },
            ],
          },
        ],
      } as never,
      context: SKIP_CTX,
    })
  }

  console.log('\n✅ WordPress XML Migration Complete!')
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Migration failed:', err)
  process.exit(1)
})
