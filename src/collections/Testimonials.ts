import type { CollectionConfig } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    group: 'People & Trust',
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'authorRole', 'featured', 'updatedAt'],
    description: 'Voices from beneficiaries, donors, partners, and community leaders.',
  },
  access: {
    read: anyone,
    create: adminOrEditor,
    update: adminOrEditor,
    delete: adminOrEditor,
  },
  hooks: {
    afterChange: [createRevalidateAfterChange({ pathPrefix: '', listPaths: ['/'], tag: 'testimonials' })],
    afterDelete: [createRevalidateAfterDelete({ pathPrefix: '', listPaths: ['/'], tag: 'testimonials' })],
  },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        { name: 'authorName', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'authorRole',
          type: 'text',
          admin: { width: '50%', placeholder: 'e.g. Donor, Partner, Scholarship Beneficiary' },
        },
      ],
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
  ],
}
