import type { GlobalConfig } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { linkField } from '@/fields/link'
import { createRevalidateGlobalHook } from '@/hooks/revalidateGlobal'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  admin: {
    group: 'Site Configuration',
    description:
      'Manage footer columns, mission statement, newsletter toggle, and legal links. Contact info, socials, and registration details are pulled automatically from Site Settings.',
  },
  access: {
    read: anyone,
    update: adminOrEditor,
  },
  hooks: {
    afterChange: [createRevalidateGlobalHook('global_footer')],
  },
  fields: [
    {
      name: 'ctaBanner',
      type: 'group',
      label: 'Top Call-To-Action Strip',
      admin: {
        description:
          'Edit the highlighted Merlot-to-Emerald call-to-action card at the top of the footer across every page.',
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Show Top Footer Call-To-Action Strip',
          defaultValue: true,
        },
        {
          name: 'heading',
          type: 'text',
          defaultValue: 'Help Us Fund Our Active Campaigns & Transform Lives Today',
          admin: { condition: (_, siblingData) => siblingData?.enabled !== false },
        },
        {
          name: 'body',
          type: 'textarea',
          defaultValue:
            "Give directly toward Back-to-School scholarships, Orphanage feeding, Clean Water, Sanitary Pads, or Women's Empowerment via CamerPay, PayPal, or Bank Transfer.",
          admin: { condition: (_, siblingData) => siblingData?.enabled !== false },
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => siblingData?.enabled !== false },
          fields: [
            { name: 'primaryLabel', type: 'text', defaultValue: 'Donate Now', admin: { width: '50%' } },
            { name: 'primaryUrl', type: 'text', defaultValue: '/donate', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => siblingData?.enabled !== false },
          fields: [
            { name: 'secondaryLabel', type: 'text', defaultValue: 'Join as Volunteer', admin: { width: '50%' } },
            { name: 'secondaryUrl', type: 'text', defaultValue: '/volunteer', admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      name: 'missionSummary',
      type: 'textarea',
      defaultValue:
        'Empowering orphans, youths, widows, and persons with disabilities in Cameroon through education, menstrual dignity, sustainable agriculture, and community care.',
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Footer Link Columns',
      maxRows: 3,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'heading',
          type: 'text',
          required: true,
          admin: { placeholder: 'e.g. Explore, Programs, Get Involved' },
        },
        {
          name: 'links',
          type: 'array',
          maxRows: 8,
          admin: { initCollapsed: true },
          fields: [linkField({ appearances: false })],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'showNewsletter',
          type: 'checkbox',
          label: 'Show Newsletter Signup Box',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'showOfficeMapCard',
          type: 'checkbox',
          label: 'Show Interactive Buea Office Map Card',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'legalLinks',
      type: 'array',
      label: 'Bottom Legal Links',
      maxRows: 4,
      admin: { initCollapsed: true },
      fields: [linkField({ appearances: false })],
    },
    {
      name: 'copyrightNotice',
      type: 'text',
      defaultValue: 'All rights reserved.',
      admin: {
        description: 'Appended after "© <Year> Joyous Charity Organization".',
      },
    },
  ],
}
