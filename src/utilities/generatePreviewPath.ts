import type { PayloadRequest } from 'payload'

const collectionPathMap: Record<string, string> = {
  pages: '',
  programs: '/programs',
  posts: '/news',
  'team-members': '/team',
  reports: '/reports',
}

export const generatePreviewPath = ({
  collection,
  slug,
}: {
  collection: string
  slug?: string | null
  req?: PayloadRequest
}): string => {
  const baseUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
  const prefix = collectionPathMap[collection] ?? ''
  const path = slug === 'home' && prefix === '' ? '/' : `${prefix}/${slug || ''}`
  const params = new URLSearchParams({
    slug: slug || '',
    collection,
    path,
    previewSecret: process.env.PREVIEW_SECRET || '',
  })

  return `${baseUrl}/api/preview?${params.toString()}`
}
