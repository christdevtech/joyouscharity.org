import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { adminOrEditor, authenticated, authenticatedOrPublished } from '@/access'
import { richPostLexical } from '@/fields/defaultLexical'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: {
    singular: 'News Story',
    plural: 'News & Field Updates',
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'categories', 'publishedAt', 'featured', '_status'],
    description:
      'Field updates, outreach stories, and impact news. Add inline Photo Galleries inside the editor to display interactive Zoom Lightbox clusters.',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({ slug: data?.slug as string, collection: 'posts', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'posts', req }),
  },
  access: {
    read: authenticatedOrPublished,
    create: authenticated,
    update: authenticated,
    delete: adminOrEditor,
  },
  defaultSort: '-publishedAt',
  hooks: {
    afterChange: [
      createRevalidateAfterChange({
        pathPrefix: '/news',
        listPaths: ['/news', '/'],
        tag: 'posts',
      }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({
        pathPrefix: '/news',
        listPaths: ['/news', '/'],
        tag: 'posts',
      }),
    ],
  },
  versions: {
    drafts: {
      autosave: { interval: 250 },
    },
    maxPerDoc: 25,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Story & Galleries',
          fields: [
            {
              name: 'excerpt',
              type: 'textarea',
              admin: {
                description: 'Short summary displayed on News cards and WhatsApp/social link previews.',
              },
            },
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
              editor: richPostLexical,
              admin: {
                description:
                  'Write your story and insert "Photo Gallery (Lightbox)" blocks anywhere to display zoomable photo clusters.',
              },
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'relatedProgram',
      type: 'relationship',
      relationTo: 'programs',
      admin: {
        position: 'sidebar',
        description:
          'Link this story to an Active Fundraising Campaign to show a live "Support This Cause" box inside the article!',
      },
    },
    {
      name: 'authors',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Feature at Top of News & Homepage',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    slugField(),
  ],
}
