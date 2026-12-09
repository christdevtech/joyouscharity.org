import type { CollectionConfig } from 'payload'
import { adminOrEditor, anyone } from '@/access'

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
  },
}
