import type { CollectionConfig } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'

export const Documents: CollectionConfig = {
  slug: 'documents',
  admin: {
    group: 'Media & Files',
    useAsTitle: 'title',
    defaultColumns: ['title', 'filename', 'filesize', 'updatedAt'],
    description: 'Public downloadable PDF files (Newsletters, Annual/Progress Reports, Project Proposals).',
  },
  access: {
    read: anyone,
    create: adminOrEditor,
    update: adminOrEditor,
    delete: adminOrEditor,
  },
  hooks: {
    afterChange: [
      createRevalidateAfterChange({
        pathPrefix: '/reports',
        listPaths: ['/reports'],
        tag: 'documents',
      }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({
        pathPrefix: '/reports',
        listPaths: ['/reports'],
        tag: 'documents',
      }),
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Clean display title for this PDF document.' },
    },
    {
      name: 'description',
      type: 'text',
    },
  ],
  upload: {
    mimeTypes: ['application/pdf'],
    // Enforce immutable 1-year caching on fallback /api/documents/file/* requests
    modifyResponseHeaders: ({ headers }) => {
      const next = new Headers(headers)
      next.set('Cache-Control', 'public, max-age=31536000, immutable')
      return next
    },
  },
}
