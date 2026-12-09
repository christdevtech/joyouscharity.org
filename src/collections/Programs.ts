import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { adminOrEditor, authenticatedOrPublished } from '@/access'
import { richPostLexical } from '@/fields/defaultLexical'
import { iconField } from '@/fields/icon'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'

export const Programs: CollectionConfig = {
  slug: 'programs',
  labels: {
    singular: 'Program & Campaign',
    plural: 'Programs & Fundraising',
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'isFundraisingOpen', 'fundraisingCadence', 'financialTarget', 'amountRaised', 'status'],
    description:
      'Manage Joyous Charity causes AND Active Fundraising Campaigns (weekly, monthly, quarterly, or yearly goals with live progress bars and direct CamerPay donations).',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({ slug: data?.slug as string, collection: 'programs', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'programs', req }),
  },
  access: {
    read: authenticatedOrPublished,
    create: adminOrEditor,
    update: adminOrEditor,
    delete: adminOrEditor,
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.camerpayPaymentLinkUrl && !data.camerpayPaymentLinkCode) {
          const trimmed = String(data.camerpayPaymentLinkUrl).trim().replace(/\/+$/, '')
          const lastSegment = trimmed.split('/').pop()
          if (lastSegment && /^[A-Za-z0-9_-]{3,64}$/.test(lastSegment)) {
            data.camerpayPaymentLinkCode = lastSegment
          }
        }
        return data
      },
    ],
    afterChange: [
      createRevalidateAfterChange({
        pathPrefix: '/programs',
        listPaths: ['/programs', '/donate', '/'],
        tag: 'programs',
      }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({
        pathPrefix: '/programs',
        listPaths: ['/programs', '/donate', '/'],
        tag: 'programs',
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
      admin: {
        placeholder: 'e.g. Yearly Back-to-School Fundraising 2026',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview & Story',
          fields: [
            iconField({
              name: 'icon',
              label: 'Program Icon',
              defaultCategory: 'charity',
              defaultValue: 'hand-heart',
              description: 'Visual icon displayed on cards, badges, and fundraising widgets.',
            }),
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              admin: {
                description: 'Concise 2–3 sentence summary shown on cards and social shares.',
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
              editor: richPostLexical,
              admin: {
                description:
                  'Full program story, beneficiaries, budget breakdown, and inline Lightbox photo galleries.',
              },
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'Program Photo Gallery (Zoom Lightbox)',
              admin: {
                initCollapsed: true,
                description:
                  'Photos displayed in an interactive cluster gallery with zoom & swipe lightbox navigation.',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'caption',
                  type: 'text',
                },
              ],
            },
          ],
        },
        {
          label: 'Fundraising & Budget',
          description:
            'Turn any program into an Active Fundraising Campaign with a public total goal, live progress bar, and direct online CamerPay (camerpay.biz) checkout.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'isFundraisingOpen',
                  type: 'checkbox',
                  label: 'Open for Active Fundraising Now',
                  defaultValue: false,
                  admin: {
                    width: '50%',
                    description:
                      'Check to feature this project in Active Fundraising showcases and allow visitors to donate directly toward its goal.',
                  },
                },
                {
                  name: 'fundraisingCadence',
                  type: 'select',
                  label: 'Fundraising Cycle / Cadence',
                  defaultValue: 'ongoing',
                  options: [
                    { label: 'Weekly Drive', value: 'weekly' },
                    { label: 'Monthly Program', value: 'monthly' },
                    { label: 'Quarterly Campaign', value: 'quarterly' },
                    { label: 'Yearly Campaign', value: 'yearly' },
                    { label: 'One-Time Project', value: 'one-time' },
                    { label: 'Ongoing Initiative', value: 'ongoing' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'financialTarget',
                  type: 'number',
                  label: 'Total Fundraising Goal (USD)',
                  min: 0,
                  admin: {
                    width: '34%',
                    placeholder: 'e.g. 10000',
                    description: 'Total budget needed in USD (automatically converted to XAF for CamerPay).',
                  },
                },
                {
                  name: 'amountRaised',
                  type: 'number',
                  label: 'Total Raised So Far (USD)',
                  defaultValue: 0,
                  min: 0,
                  admin: {
                    width: '33%',
                    description:
                      'Automatically updated when verified online/offline Donations complete (can also include historical baseline).',
                  },
                },
                {
                  name: 'donorCount',
                  type: 'number',
                  label: 'Number of Donors',
                  defaultValue: 0,
                  min: 0,
                  admin: { width: '33%' },
                },
              ],
            },
            {
              name: 'presetAmountsUsd',
              type: 'array',
              label: 'Suggested Donation Amounts (USD)',
              admin: {
                initCollapsed: true,
                description:
                  'Custom quick-pick donation pills shown on this campaign (e.g. $10, $25, $50, $100).',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'amount',
                      type: 'number',
                      required: true,
                      min: 1,
                      admin: { width: '30%', placeholder: '25' },
                    },
                    {
                      name: 'impactLabel',
                      type: 'text',
                      admin: { width: '70%', placeholder: 'e.g. Feeds 5 orphans for a week' },
                    },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'location',
                  type: 'text',
                  admin: { width: '34%', placeholder: 'e.g. Molyko-Buea & Limbe, Cameroon' },
                },
                {
                  name: 'dateOfExecution',
                  type: 'text',
                  label: 'Execution Period / Timeline',
                  admin: { width: '33%', placeholder: 'e.g. August – September 2026' },
                },
                {
                  name: 'endDate',
                  type: 'date',
                  label: 'Campaign Deadline (Optional)',
                  admin: { width: '33%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'camerpayPaymentLinkUrl',
                  type: 'text',
                  label: 'Direct CamerPay Payment Link URL',
                  admin: {
                    width: '70%',
                    placeholder: 'https://camerpay.biz/pay/...',
                    description:
                      'Paste the dedicated CamerPay Donation Payment Link created for this campaign in camerpay.biz → Payment Links. Clicking Donate on this campaign will take donors straight to this branded checkout page.',
                  },
                },
                {
                  name: 'camerpayPaymentLinkCode',
                  type: 'text',
                  label: 'CamerPay Link Code (Auto-Tracked)',
                  index: true,
                  admin: {
                    width: '30%',
                    placeholder: 'e.g. abc123xyz',
                    description:
                      'Auto-extracted from the link URL on save so incoming CamerPay webhooks automatically credit this campaign.',
                  },
                },
              ],
            },
            {
              name: 'relatedProposal',
              type: 'relationship',
              relationTo: 'documents',
              admin: {
                description: 'Optional downloadable PDF project proposal or budget sheet.',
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
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'ongoing',
      options: [
        { label: 'Active Fundraising', value: 'active-fundraising' },
        { label: 'Ongoing Program', value: 'ongoing' },
        { label: 'Upcoming Project', value: 'upcoming' },
        { label: 'Completed Milestone', value: 'completed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Feature on Homepage',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'program-categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 20,
      admin: { position: 'sidebar' },
    },
    slugField(),
  ],
}
