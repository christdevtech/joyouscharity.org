import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { iconField } from '@/fields/icon'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'

export const ProgramCategories: CollectionConfig = {
  slug: 'program-categories',
  labels: {
    singular: 'Program Category',
    plural: 'Program Categories',
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description:
      'Categories for Programs & Fundraising Campaigns (e.g. Education, Orphans, Disability Inclusion, Women, No to Hunger).',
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
        pathPrefix: '/programs',
        listPaths: ['/programs', '/donate', '/'],
        tag: 'program-categories',
      }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({
        pathPrefix: '/programs',
        listPaths: ['/programs', '/donate', '/'],
        tag: 'program-categories',
      }),
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    iconField({
      name: 'icon',
      label: 'Category Icon',
      defaultCategory: 'charity',
    }),
    slugField(),
  ],
}
