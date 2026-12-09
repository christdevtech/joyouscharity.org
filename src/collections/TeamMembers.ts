import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: {
    singular: 'Team Member',
    plural: 'Team & Ambassadors',
  },
  admin: {
    group: 'People & Trust',
    useAsTitle: 'name',
    defaultColumns: ['name', 'position', 'group', 'featureAsTestimonial', 'displayOrder'],
    description:
      'Leadership, coordinators, volunteers, and international ambassadors. Each person gets a full profile page at /team/<slug>.',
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
        pathPrefix: '/team',
        listPaths: ['/team', '/about'],
        tag: 'team-members',
      }),
    ],
    afterDelete: [
      createRevalidateAfterDelete({
        pathPrefix: '/team',
        listPaths: ['/team', '/about'],
        tag: 'team-members',
      }),
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'position',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
            placeholder: 'e.g. Founder & President, Agropastoral Coordinator, Ambassador (UAE)',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'group',
          type: 'select',
          required: true,
          defaultValue: 'coordinators',
          options: [
            { label: 'Founder & Executive Leadership', value: 'leadership' },
            { label: 'Coordinators & Staff', value: 'coordinators' },
            { label: 'Volunteers', value: 'volunteers' },
            { label: 'International Ambassadors & Partners', value: 'ambassadors' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'location',
          type: 'text',
          admin: { width: '50%', placeholder: 'e.g. Buea, Cameroon or Dubai, UAE' },
        },
      ],
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'qualifications',
      type: 'text',
      admin: { placeholder: 'Optional academic or professional qualifications' },
    },
    {
      name: 'bio',
      type: 'textarea',
      admin: { description: 'Short biography shown on the member profile page.' },
    },
    {
      name: 'testimonial',
      type: 'textarea',
      admin: {
        description:
          'Personal quote or reflection about Joyous Charity. Check "Feature as Testimonial" in the sidebar to include it in testimonial carousels.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'website',
          type: 'text',
          admin: { width: '50%', placeholder: 'https://... (optional)' },
        },
        {
          name: 'phone',
          type: 'text',
          admin: { width: '50%', description: 'Optional public contact phone.' },
        },
      ],
    },
    {
      name: 'featureAsTestimonial',
      type: 'checkbox',
      label: 'Feature Quote in Testimonials Carousel',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 50,
      admin: {
        position: 'sidebar',
        description: 'Lower numbers appear first (e.g. 1 for Founder).',
      },
    },
    slugField({ useAsSlug: 'name' }),
  ],
}
