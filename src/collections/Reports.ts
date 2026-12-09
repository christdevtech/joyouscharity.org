import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'

export const Reports: CollectionConfig = {
  slug: 'reports',
  labels: {
    singular: 'Report / Newsletter',
    plural: 'Reports & Newsletters',
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'documentType', 'language', 'periodLabel', 'publishedDate'],
    description:
      'Downloadable Newsletters, Progress Reports, Annual Reports, and Project Proposals (supports English & French editions).',
  },
  access: {
    read: anyone,
    create: adminOrEditor,
    update: adminOrEditor,
    delete: adminOrEditor,
  },
  defaultSort: '-publishedDate',
  hooks: {
    afterChange: [
      createRevalidateAfterChange({ pathPrefix: '/reports', listPaths: ['/reports', '/'], tag: 'reports' }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({ pathPrefix: '/reports', listPaths: ['/reports', '/'], tag: 'reports' }),
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'documentType',
          type: 'select',
          required: true,
          defaultValue: 'newsletter',
          options: [
            { label: 'Newsletter Edition', value: 'newsletter' },
            { label: 'Progress Report', value: 'progress-report' },
            { label: 'Annual Report', value: 'annual-report' },
            { label: 'Project Proposal / Budget', value: 'project-proposal' },
          ],
          admin: { width: '34%' },
        },
        {
          name: 'language',
          type: 'select',
          required: true,
          defaultValue: 'en',
          options: [
            { label: 'English (EN)', value: 'en' },
            { label: 'Français (FR)', value: 'fr' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'periodLabel',
          type: 'text',
          admin: { width: '33%', placeholder: 'e.g. September 2021 – June 2022' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'edition', type: 'text', admin: { width: '50%', placeholder: 'e.g. Edition 3' } },
        { name: 'publishedDate', type: 'date', admin: { width: '50%' } },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'pdfFile',
          type: 'relationship',
          relationTo: 'documents',
          required: true,
          admin: { width: '50%', description: 'Select or upload the PDF from Documents.' },
        },
        {
          name: 'coverImage',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%', description: 'Optional cover thumbnail.' },
        },
      ],
    },
    {
      name: 'legacyDownloadHash',
      type: 'text',
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Legacy WordPress ?jet_download=<hash> value so old shared PDF links automatically redirect to this document.',
      },
    },
    slugField(),
  ],
}
