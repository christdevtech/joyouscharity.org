import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import type {
  Category,
  DonationSetting,
  Footer,
  Form,
  Header,
  Media,
  Page,
  Partner,
  Post,
  Program,
  ProgramCategory,
  Report,
  SiteSetting,
  TeamMember,
  Testimonial,
} from '@/payload-types'
import { normalizeEdgePathname } from '@/lib/cache/edgeCache'

const CACHE_TTL_SECONDS = 3600

const safeQuery = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn()
  } catch {
    return fallback
  }
}

/**
 * Reusable single-source-of-truth persistent query cache backed by OpenNext's
 * Regional R2 Incremental Cache + DO Sharded Tag Cache.
 *
 * Errors inside `fetcher` are intentionally NOT caught before `unstable_cache`
 * so transient failures never poison the cache; the outer fallback handles them
 * cleanly (and also keeps CLI/test contexts working outside Next's cache store).
 */
const cachedQuery = async <T>(
  keyParts: string[],
  tags: string[],
  fetcher: () => Promise<T>,
  fallback: T,
): Promise<T> => {
  try {
    const fn = unstable_cache(fetcher, keyParts, {
      revalidate: CACHE_TTL_SECONDS,
      tags,
    })
    return await fn()
  } catch {
    return safeQuery(fetcher, fallback)
  }
}

const isDraftModeEnabled = async (): Promise<boolean> => {
  try {
    const { isEnabled } = await draftMode()
    return isEnabled
  } catch {
    return false
  }
}

export const getSiteGlobals = cache(
  async (): Promise<{
    siteSettings: SiteSetting | null
    donationSettings: DonationSetting | null
    header: Header | null
    footer: Footer | null
  }> => {
    return cachedQuery(
      ['cms-site-globals'],
      ['global_site-settings', 'global_donation-settings', 'global_header', 'global_footer'],
      async () => {
        const payload = await getPayload({ config })
        const [siteSettings, donationSettings, header, footer] = await Promise.all([
          payload.findGlobal({ slug: 'site-settings', depth: 1 }),
          payload.findGlobal({ slug: 'donation-settings', depth: 1 }),
          payload.findGlobal({ slug: 'header', depth: 1 }),
          payload.findGlobal({ slug: 'footer', depth: 1 }),
        ])
        return { siteSettings, donationSettings, header, footer }
      },
      { siteSettings: null, donationSettings: null, header: null, footer: null },
    )
  },
)

export const getPageBySlug = cache(async (slug: string): Promise<Page | null> => {
  const draft = await isDraftModeEnabled()
  if (draft) {
    return safeQuery(async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'pages',
        draft: true,
        limit: 1,
        depth: 2,
        overrideAccess: true,
        where: { slug: { equals: slug } },
      })
      return res.docs[0] || null
    }, null)
  }

  return cachedQuery(
    ['cms-page-by-slug', slug],
    ['pages', `page:${slug}`],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'pages',
        draft: false,
        limit: 1,
        depth: 2,
        where: { slug: { equals: slug } },
      })
      return res.docs[0] || null
    },
    null,
  )
})

export const getPrograms = cache(
  async (opts?: { fundraisingOnly?: boolean; categorySlug?: string; limit?: number }): Promise<Program[]> => {
    const fundraisingOnly = Boolean(opts?.fundraisingOnly)
    const categorySlug = opts?.categorySlug || ''
    const limit = opts?.limit ?? 24

    return cachedQuery(
      ['cms-programs-list', String(fundraisingOnly), categorySlug, String(limit)],
      ['programs', 'program-categories'],
      async () => {
        const payload = await getPayload({ config })
        const where: Record<string, unknown> = {
          _status: { equals: 'published' },
        }
        if (fundraisingOnly) {
          where.isFundraisingOpen = { equals: true }
        }
        if (categorySlug) {
          where['categories.slug'] = { equals: categorySlug }
        }
        const res = await payload.find({
          collection: 'programs',
          where: where as never,
          sort: 'displayOrder',
          limit,
          depth: 1,
          // Omit heavy richText `content`, `gallery`, `meta`, and `relatedProposal` on archive listings
          select: {
            title: true,
            slug: true,
            icon: true,
            summary: true,
            heroImage: true,
            isFundraisingOpen: true,
            fundraisingCadence: true,
            financialTarget: true,
            amountRaised: true,
            donorCount: true,
            presetAmountsUsd: true,
            location: true,
            dateOfExecution: true,
            endDate: true,
            camerpayPaymentLinkUrl: true,
            camerpayPaymentLinkCode: true,
            status: true,
            featured: true,
            categories: true,
            displayOrder: true,
          },
        })
        return res.docs as Program[]
      },
      [],
    )
  },
)

export const getProgramBySlug = cache(async (slug: string): Promise<Program | null> => {
  const draft = await isDraftModeEnabled()
  if (draft) {
    return safeQuery(async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'programs',
        draft: true,
        limit: 1,
        depth: 2,
        overrideAccess: true,
        where: { slug: { equals: slug } },
      })
      return res.docs[0] || null
    }, null)
  }

  return cachedQuery(
    ['cms-program-by-slug', slug],
    ['programs', 'documents', 'media'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'programs',
        draft: false,
        limit: 1,
        depth: 2,
        where: { slug: { equals: slug } },
      })
      return res.docs[0] || null
    },
    null,
  )
})

export const getProgramCategories = cache(async (): Promise<ProgramCategory[]> => {
  return cachedQuery(
    ['cms-program-categories'],
    ['program-categories'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'program-categories',
        limit: 30,
        sort: 'title',
        depth: 0,
      })
      return res.docs
    },
    [],
  )
})

export const getPosts = cache(
  async (opts?: { categorySlug?: string; page?: number; limit?: number }) => {
    const categorySlug = opts?.categorySlug || ''
    const page = opts?.page ?? 1
    const limit = opts?.limit ?? 9

    return cachedQuery(
      ['cms-posts-list', categorySlug, String(page), String(limit)],
      ['posts', 'categories'],
      async () => {
        const payload = await getPayload({ config })
        const where: Record<string, unknown> = { _status: { equals: 'published' } }
        if (categorySlug) {
          where['categories.slug'] = { equals: categorySlug }
        }
        const res = await payload.find({
          collection: 'posts',
          where: where as never,
          sort: '-publishedAt',
          page,
          limit,
          depth: 1,
          // Omit heavy richText `content`, `meta`, `authors`, and `relatedProgram` on news archive cards
          select: {
            title: true,
            slug: true,
            excerpt: true,
            heroImage: true,
            publishedAt: true,
            createdAt: true,
            categories: true,
            featured: true,
          },
        })
        return {
          ...res,
          docs: res.docs as Post[],
        }
      },
      {
        docs: [] as Post[],
        totalDocs: 0,
        limit,
        totalPages: 1,
        page: 1,
        pagingCounter: 1,
        hasPrevPage: false,
        hasNextPage: false,
        prevPage: null,
        nextPage: null,
      },
    )
  },
)

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
  const draft = await isDraftModeEnabled()
  if (draft) {
    return safeQuery(async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'posts',
        draft: true,
        limit: 1,
        depth: 2,
        overrideAccess: true,
        where: { slug: { equals: slug } },
      })
      return res.docs[0] || null
    }, null)
  }

  return cachedQuery(
    ['cms-post-by-slug', slug],
    ['posts', 'programs', 'categories'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'posts',
        draft: false,
        limit: 1,
        depth: 2,
        where: { slug: { equals: slug } },
      })
      return res.docs[0] || null
    },
    null,
  )
})

export const getNewsCategories = cache(async (): Promise<Category[]> => {
  return cachedQuery(
    ['cms-news-categories'],
    ['categories'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'categories',
        limit: 40,
        sort: 'title',
        depth: 0,
      })
      return res.docs
    },
    [],
  )
})

export const getTeamMembers = cache(
  async (opts?: { group?: string; limit?: number }): Promise<TeamMember[]> => {
    const group = opts?.group || 'all'
    const limit = opts?.limit ?? 50

    return cachedQuery(
      ['cms-team-members', group, String(limit)],
      ['team-members'],
      async () => {
        const payload = await getPayload({ config })
        const where = group !== 'all' ? { group: { equals: group } } : undefined
        const res = await payload.find({
          collection: 'team-members',
          where: where as never,
          sort: 'displayOrder',
          limit,
          depth: 1,
          // Omit long `bio` / `qualifications` / `website` / `phone` on directory & slider cards
          select: {
            name: true,
            slug: true,
            position: true,
            group: true,
            location: true,
            photo: true,
            testimonial: true,
            featureAsTestimonial: true,
            displayOrder: true,
          },
        })
        return res.docs as TeamMember[]
      },
      [],
    )
  },
)

export const getTeamMemberBySlug = cache(async (slug: string): Promise<TeamMember | null> => {
  return cachedQuery(
    ['cms-team-member-by-slug', slug],
    ['team-members'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'team-members',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 1,
      })
      return res.docs[0] || null
    },
    null,
  )
})

export const getPartners = cache(async (): Promise<Partner[]> => {
  return cachedQuery(
    ['cms-partners'],
    ['partners'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'partners',
        sort: 'displayOrder',
        limit: 30,
        depth: 1,
      })
      return res.docs
    },
    [],
  )
})

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  return cachedQuery(
    ['cms-testimonials'],
    ['testimonials'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'testimonials',
        where: { featured: { equals: true } },
        limit: 20,
        depth: 1,
      })
      return res.docs
    },
    [],
  )
})

export const getReports = cache(async (documentType?: string): Promise<Report[]> => {
  const typeKey = documentType || 'all'
  return cachedQuery(
    ['cms-reports', typeKey],
    ['reports', 'documents'],
    async () => {
      const payload = await getPayload({ config })
      const where = typeKey !== 'all' ? { documentType: { equals: typeKey } } : undefined
      const res = await payload.find({
        collection: 'reports',
        where: where as never,
        sort: '-publishedDate',
        limit: 40,
        depth: 1,
      })
      return res.docs
    },
    [],
  )
})

export const getGalleryMedia = cache(async (category?: string): Promise<Media[]> => {
  const catKey = category || 'all'
  return cachedQuery(
    ['cms-gallery-media', catKey],
    ['media'],
    async () => {
      const payload = await getPayload({ config })
      const where: Record<string, unknown> = {}
      if (catKey !== 'all') {
        where.galleryCategory = { equals: catKey }
      }
      const res = await payload.find({
        collection: 'media',
        where: where as never,
        sort: '-createdAt',
        limit: 60,
        depth: 0,
      })
      return res.docs
    },
    [],
  )
})

export const getContactForm = cache(async (): Promise<Form | null> => {
  return cachedQuery(
    ['cms-contact-form'],
    ['forms'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'forms',
        where: { title: { like: 'Contact' } },
        limit: 1,
        depth: 0,
      })
      return res.docs[0] || null
    },
    null,
  )
})

const REDIRECT_COLLECTION_PREFIX: Record<string, string> = {
  pages: '',
  programs: '/programs',
  posts: '/news',
  reports: '/reports',
  'team-members': '/team',
}

/**
 * Looks up a Layer 3 CMS-editable redirect at `depth: 0` with targeted slug-only
 * fallback resolution and persistent `redirects` tag caching.
 */
export const lookupPayloadRedirect = cache(async (pathname: string): Promise<string | null> => {
  const normalized = normalizeEdgePathname(pathname)
  return cachedQuery(
    ['cms-redirect', normalized],
    ['redirects'],
    async () => {
      const payload = await getPayload({ config })
      const res = await payload.find({
        collection: 'redirects',
        where: {
          or: [{ from: { equals: normalized } }, { from: { equals: `${normalized}/` } }],
        },
        limit: 1,
        depth: 0,
        select: {
          from: true,
          to: true,
        },
      })

      const item = res.docs[0]
      if (!item) return null
      if (item.to?.url) return item.to.url

      const ref = item.to?.reference
      if (!ref || !ref.relationTo || ref.value === null || ref.value === undefined) return null

      let slug = ''
      if (typeof ref.value === 'object' && 'slug' in ref.value) {
        slug = String((ref.value as { slug?: string }).slug || '')
      } else {
        const target = (await payload.findByID({
          collection: ref.relationTo,
          id: ref.value,
          depth: 0,
          select: { slug: true } as never,
        })) as { slug?: string } | null
        slug = String(target?.slug || '')
      }

      if (!slug) return null
      const prefix = REDIRECT_COLLECTION_PREFIX[ref.relationTo] ?? ''
      return slug === 'home' && prefix === '' ? '/' : `${prefix}/${slug}`
    },
    null,
  )
})
