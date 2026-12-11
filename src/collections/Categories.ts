import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { iconField } from '@/fields/icon'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: 'News Category',
    plural: 'News Categories',
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description: 'Organize news stories and field updates into clear browsable topics.',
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
        pathPrefix: '/news',
        listPaths: ['/news', '/'],
        tag: 'categories',
      }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({
        pathPrefix: '/news',
        listPaths: ['/news', '/'],
        tag: 'categories',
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
