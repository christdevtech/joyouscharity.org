import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(
    /\/$/,
    '',
  )

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/about',
    '/programs',
    '/programs?fundraising=open',
    '/news',
    '/reports',
    '/reports?type=newsletter',
    '/reports?type=progress-report',
    '/reports?type=project-proposal',
    '/gallery',
    '/gallery?category=education',
    '/gallery?category=orphanages',
    '/gallery?category=health',
    '/gallery?category=agriculture',
    '/gallery?category=empowerment',
    '/gallery?category=disability',
    '/gallery?category=events',
    '/team',
    '/donate',
    '/volunteer',
    '/contact',
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency:
      route === '' || route.startsWith('/news') || route.startsWith('/programs')
        ? 'weekly'
        : 'monthly',
    priority: route === '' ? 1 : route === '/donate' || route === '/programs' || route === '/programs?fundraising=open' ? 0.9 : 0.75,
  }))

  try {
    const payload = await getPayload({ config })
    const [pages, programs, programCategories, posts, newsCategories, reports, team] =
      await Promise.all([
        payload.find({
          collection: 'pages',
          where: { _status: { equals: 'published' } },
          limit: 200,
          depth: 0,
          select: { slug: true, updatedAt: true },
        }),
        payload.find({
          collection: 'programs',
          where: { _status: { equals: 'published' } },
          limit: 200,
          depth: 0,
          select: { slug: true, updatedAt: true },
        }),
        payload.find({
          collection: 'program-categories',
          limit: 100,
          depth: 0,
          select: { slug: true, updatedAt: true },
        }),
        payload.find({
          collection: 'posts',
          where: { _status: { equals: 'published' } },
          limit: 500,
          depth: 0,
          select: { slug: true, updatedAt: true },
        }),
        payload.find({
          collection: 'categories',
          limit: 100,
          depth: 0,
          select: { slug: true, updatedAt: true },
        }),
        payload.find({
          collection: 'reports',
          limit: 200,
          depth: 0,
          select: { slug: true, updatedAt: true },
        }),
        payload.find({
          collection: 'team-members',
          limit: 200,
          depth: 0,
          select: { slug: true, updatedAt: true },
        }),
      ])

    const dynamicEntries: MetadataRoute.Sitemap = [
      ...pages.docs
        .filter(
          (p) =>
            p.slug &&
            ![
              'home',
              'about',
              'programs',
              'news',
              'reports',
              'gallery',
              'team',
              'donate',
              'volunteer',
              'contact',
            ].includes(p.slug),
        )
        .map((p) => ({
          url: `${siteUrl}/${p.slug}`,
          lastModified: new Date(p.updatedAt),
          priority: 0.7,
        })),
      ...programs.docs
        .filter((p) => p.slug)
        .map((p) => ({
          url: `${siteUrl}/programs/${p.slug}`,
          lastModified: new Date(p.updatedAt),
          changeFrequency: 'weekly' as const,
          priority: 0.9,
        })),
      ...programCategories.docs
        .filter((c) => c.slug)
        .map((c) => ({
          url: `${siteUrl}/programs?category=${encodeURIComponent(c.slug!)}`,
          lastModified: new Date(c.updatedAt),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        })),
      ...posts.docs
        .filter((p) => p.slug)
        .map((p) => ({
          url: `${siteUrl}/news/${p.slug}`,
          lastModified: new Date(p.updatedAt),
          changeFrequency: 'monthly' as const,
          priority: 0.75,
        })),
      ...newsCategories.docs
        .filter((c) => c.slug)
        .map((c) => ({
          url: `${siteUrl}/news?category=${encodeURIComponent(c.slug!)}`,
          lastModified: new Date(c.updatedAt),
          changeFrequency: 'weekly' as const,
          priority: 0.75,
        })),
      ...reports.docs
        .filter((r) => r.slug)
        .map((r) => ({
          url: `${siteUrl}/reports?highlight=${encodeURIComponent(r.slug!)}`,
          lastModified: new Date(r.updatedAt),
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        })),
      ...team.docs
        .filter((t) => t.slug)
        .map((t) => ({
          url: `${siteUrl}/team/${t.slug}`,
          lastModified: new Date(t.updatedAt),
          changeFrequency: 'monthly' as const,
          priority: 0.6,
        })),
    ]

    return [...staticRoutes, ...dynamicEntries]
  } catch {
    return staticRoutes
  }
}
