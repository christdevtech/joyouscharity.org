import { getPayload } from 'payload'
import config from '@payload-config'

const resolveUrl = (collection?: string, slug?: string | null): string => {
  if (!slug) return '/'
  switch (collection) {
    case 'programs':
      return `/programs/${slug}`
    case 'posts':
      return `/news/${slug}`
    case 'reports':
      return `/reports?highlight=${encodeURIComponent(slug)}`
    case 'team-members':
      return `/team/${slug}`
    case 'pages':
      return slug === 'home' ? '/' : `/${slug}`
    default:
      return `/${slug}`
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = (searchParams.get('q') || '').trim()

  if (q.length < 2) {
    return Response.json({ results: [] })
  }

  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'search',
      limit: 12,
      where: {
        or: [
          { title: { like: q } },
          { excerpt: { like: q } },
          { categoryLabel: { like: q } },
        ],
      },
    })

    const results = found.docs.map((doc) => ({
      id: doc.id,
      title: doc.title || 'Untitled',
      excerpt: doc.excerpt || '',
      categoryLabel: doc.categoryLabel || 'Content',
      url: resolveUrl(doc.doc?.relationTo, doc.slug),
    }))

    return Response.json({ results })
  } catch (error) {
    return Response.json(
      { results: [], error: error instanceof Error ? error.message : 'Search error' },
      { status: 500 },
    )
  }
}
