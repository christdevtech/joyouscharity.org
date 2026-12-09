import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: {
    singular: 'Partner',
    plural: 'Partners & Sponsors',
  },
  admin: {
    group: 'People & Trust',
    useAsTitle: 'name',
    defaultColumns: ['name', 'partnerType', 'website', 'displayOrder'],
    description: 'Partner organizations, international NGOs, and sponsors featured across the site.',
  },
  access: {
    read: anyone,
    create: adminOrEditor,
    update: adminOrEditor,
    delete: adminOrEditor,
  },
  defaultSort: 'displayOrder',
  hooks: {
    afterChange: [
      createRevalidateAfterChange({
        pathPrefix: '/about',
        listPaths: ['/', '/about'],
        tag: 'partners',
      }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({
        pathPrefix: '/about',
        listPaths: ['/', '/about'],
        tag: 'partners',
      }),
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'website',
          type: 'text',
          admin: { width: '60%', placeholder: 'https://...' },
        },
        {
          name: 'partnerType',
          type: 'select',
          defaultValue: 'ngo',
          options: [
            { label: 'NGO / Humanitarian Partner', value: 'ngo' },
            { label: 'International Ministry / Mission', value: 'mission' },
            { label: 'Healthcare / Institutional Partner', value: 'institutional' },
            { label: 'Corporate Sponsor', value: 'sponsor' },
          ],
          admin: { width: '40%' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 10,
      admin: { position: 'sidebar' },
    },
    slugField({ useAsSlug: 'name' }),
  ],
}
