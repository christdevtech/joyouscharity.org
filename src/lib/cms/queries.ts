import { cache } from 'react'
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

const safeQuery = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await fn()
  } catch {
    return fallback
  }
}

export const getSiteGlobals = cache(
  async (): Promise<{
    siteSettings: SiteSetting | null
    donationSettings: DonationSetting | null
    header: Header | null
    footer: Footer | null
  }> => {
    return safeQuery(
      async () => {
        const payload = await getPayload({ config })
        const [siteSettings, donationSettings, header, footer] = await Promise.all([
          payload.findGlobal({ slug: 'site-settings', depth: 1 }).catch((): null => null),
          payload.findGlobal({ slug: 'donation-settings', depth: 1 }).catch((): null => null),
          payload.findGlobal({ slug: 'header', depth: 1 }).catch((): null => null),
          payload.findGlobal({ slug: 'footer', depth: 1 }).catch((): null => null),
        ])
        return { siteSettings, donationSettings, header, footer }
      },
      { siteSettings: null, donationSettings: null, header: null, footer: null },
    )
  },
)

export const getPageBySlug = cache(async (slug: string): Promise<Page | null> => {
  return safeQuery(async () => {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'pages',
      draft,
      limit: 1,
      depth: 2,
      overrideAccess: draft,
      where: { slug: { equals: slug } },
    })
    return res.docs[0] || null
  }, null)
})

export const getPrograms = cache(
  async (opts?: { fundraisingOnly?: boolean; categorySlug?: string; limit?: number }): Promise<Program[]> => {
    return safeQuery(async () => {
      const payload = await getPayload({ config })
      const where: Record<string, unknown> = {
        _status: { equals: 'published' },
      }
      if (opts?.fundraisingOnly) {
        where.isFundraisingOpen = { equals: true }
      }
      if (opts?.categorySlug) {
        where['categories.slug'] = { equals: opts.categorySlug }
      }
      const res = await payload.find({
        collection: 'programs',
        where: where as never,
        sort: 'displayOrder',
        limit: opts?.limit ?? 24,
        depth: 2,
      })
      return res.docs
    }, [])
  },
)

export const getProgramBySlug = cache(async (slug: string): Promise<Program | null> => {
  return safeQuery(async () => {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'programs',
      draft,
      limit: 1,
      depth: 2,
      overrideAccess: draft,
      where: { slug: { equals: slug } },
    })
    return res.docs[0] || null
  }, null)
})

export const getProgramCategories = cache(async (): Promise<ProgramCategory[]> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const res = await payload.find({ collection: 'program-categories', limit: 30, sort: 'title' })
    return res.docs
  }, [])
})

export const getPosts = cache(
  async (opts?: { categorySlug?: string; page?: number; limit?: number }) => {
    return safeQuery(
      async () => {
        const payload = await getPayload({ config })
        const where: Record<string, unknown> = { _status: { equals: 'published' } }
        if (opts?.categorySlug) {
          where['categories.slug'] = { equals: opts.categorySlug }
        }
        return await payload.find({
          collection: 'posts',
          where: where as never,
          sort: '-publishedAt',
          page: opts?.page ?? 1,
          limit: opts?.limit ?? 9,
          depth: 2,
        })
      },
      {
        docs: [] as Post[],
        totalDocs: 0,
        limit: opts?.limit ?? 9,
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
  return safeQuery(async () => {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'posts',
      draft,
      limit: 1,
      depth: 2,
      overrideAccess: draft,
      where: { slug: { equals: slug } },
    })
    return res.docs[0] || null
  }, null)
})

export const getNewsCategories = cache(async (): Promise<Category[]> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const res = await payload.find({ collection: 'categories', limit: 40, sort: 'title' })
    return res.docs
  }, [])
})

export const getTeamMembers = cache(
  async (opts?: { group?: string; limit?: number }): Promise<TeamMember[]> => {
    return safeQuery(async () => {
      const payload = await getPayload({ config })
      const where =
        opts?.group && opts.group !== 'all' ? { group: { equals: opts.group } } : undefined
      const res = await payload.find({
        collection: 'team-members',
        where: where as never,
        sort: 'displayOrder',
        limit: opts?.limit ?? 50,
        depth: 1,
      })
      return res.docs
    }, [])
  },
)

export const getTeamMemberBySlug = cache(async (slug: string): Promise<TeamMember | null> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'team-members',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
    })
    return res.docs[0] || null
  }, null)
})

export const getPartners = cache(async (): Promise<Partner[]> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'partners',
      sort: 'displayOrder',
      limit: 30,
      depth: 1,
    })
    return res.docs
  }, [])
})

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'testimonials',
      where: { featured: { equals: true } },
      limit: 20,
      depth: 1,
    })
    return res.docs
  }, [])
})

export const getReports = cache(async (documentType?: string): Promise<Report[]> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const where =
      documentType && documentType !== 'all'
        ? { documentType: { equals: documentType } }
        : undefined
    const res = await payload.find({
      collection: 'reports',
      where: where as never,
      sort: '-publishedDate',
      limit: 40,
      depth: 2,
    })
    return res.docs
  }, [])
})

export const getGalleryMedia = cache(async (category?: string): Promise<Media[]> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const where: Record<string, unknown> = {}
    if (category && category !== 'all') {
      where.galleryCategory = { equals: category }
    }
    const res = await payload.find({
      collection: 'media',
      where: where as never,
      sort: '-createdAt',
      limit: 60,
    })
    return res.docs
  }, [])
})

export const getContactForm = cache(async (): Promise<Form | null> => {
  return safeQuery(async () => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'forms',
      where: { title: { like: 'Contact' } },
      limit: 1,
    })
    return res.docs[0] || null
  }, null)
})
