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
    '/news',
    '/reports',
    '/gallery',
    '/team',
    '/donate',
    '/volunteer',
    '/contact',
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/news' || route === '/programs' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route === '/donate' || route === '/programs' ? 0.9 : 0.8,
  }))

  try {
    const payload = await getPayload({ config })
    const [pages, programs, posts, team] = await Promise.all([
      payload.find({
        collection: 'pages',
        where: { _status: { equals: 'published' } },
        limit: 200,
        select: { slug: true, updatedAt: true },
      }),
      payload.find({
        collection: 'programs',
        where: { _status: { equals: 'published' } },
        limit: 200,
        select: { slug: true, updatedAt: true },
      }),
      payload.find({
        collection: 'posts',
        where: { _status: { equals: 'published' } },
        limit: 500,
        select: { slug: true, updatedAt: true },
      }),
      payload.find({
        collection: 'team-members',
        limit: 200,
        select: { slug: true, updatedAt: true },
      }),
    ])

    const dynamicEntries: MetadataRoute.Sitemap = [
      ...pages.docs
        .filter((p) => p.slug && !['home', 'about', 'contact', 'donate', 'volunteer'].includes(p.slug))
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
          priority: 0.85,
        })),
      ...posts.docs
        .filter((p) => p.slug)
        .map((p) => ({
          url: `${siteUrl}/news/${p.slug}`,
          lastModified: new Date(p.updatedAt),
          priority: 0.75,
        })),
      ...team.docs
        .filter((t) => t.slug)
        .map((t) => ({
          url: `${siteUrl}/team/${t.slug}`,
          lastModified: new Date(t.updatedAt),
          priority: 0.6,
        })),
    ]

    return [...staticRoutes, ...dynamicEntries]
  } catch {
    return staticRoutes
  }
}
