import type { GlobalConfig } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { iconField } from '@/fields/icon'
import { createRevalidateGlobalHook } from '@/hooks/revalidateGlobal'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Site Configuration',
    description:
      'Single source of truth for Joyous Charity branding, contact info, social links, announcement bar, analytics, and email notification destinations.',
  },
  access: {
    read: anyone,
    update: adminOrEditor,
  },
  hooks: {
    afterChange: [createRevalidateGlobalHook('global_site-settings')],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Organization & Brand',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'organizationName',
                  type: 'text',
                  required: true,
                  defaultValue: 'Joyous Charity Organization',
                  admin: { width: '50%' },
                },
                {
                  name: 'shortName',
                  type: 'text',
                  defaultValue: 'Joyous Charity',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'slogan',
                  type: 'text',
                  defaultValue: "Let's Smile Together",
                  admin: { width: '50%' },
                },
                {
                  name: 'motto',
                  type: 'text',
                  defaultValue: 'Love – Transformation – Greatness',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'registrationNumber',
                  type: 'text',
                  defaultValue: 'N°442/G. 37/C84/VOL I/SAAJP',
                  admin: {
                    width: '50%',
                    description: 'Official Cameroon NGO legalization number displayed in footer & emails.',
                  },
                },
                {
                  name: 'foundedYear',
                  type: 'number',
                  defaultValue: 2018,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    width: '50%',
                    description:
                      'Optional override — leave empty to use the official Joyous Charity default logo, or upload a new logo to replace it across the website and Admin panel.',
                  },
                },
                {
                  name: 'logoDark',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    width: '50%',
                    description:
                      'Optional dark-background/footer override (defaults to the main logo or official Joyous Charity logo).',
                  },
                },
              ],
            },
            {
              name: 'defaultOgImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Default social preview image shown when links are shared on WhatsApp, Facebook, or X.',
              },
            },
          ],
        },
        {
          label: 'Contact & Office',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  type: 'email',
                  required: true,
                  defaultValue: 'info@joyouscharity.org',
                  admin: { width: '50%' },
                },
                {
                  name: 'primaryPhone',
                  type: 'text',
                  required: true,
                  defaultValue: '+(237) 674 928 982',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'secondaryPhone',
                  type: 'text',
                  defaultValue: '+(237) 652 001 944',
                  admin: { width: '50%' },
                },
                {
                  name: 'whatsappNumber',
                  type: 'text',
                  defaultValue: '237674928982',
                  admin: {
                    width: '50%',
                    description: 'Digits only with country code (no + or spaces) for WhatsApp chat links.',
                  },
                },
              ],
            },
            {
              name: 'address',
              type: 'textarea',
              defaultValue: 'Untarred Malingo Street, Molyko-Buea, Southwest Region, Cameroon',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'latitude',
                  type: 'number',
                  defaultValue: 4.154889,
                  admin: { width: '33%', description: 'Office GPS latitude (e.g. 4.154889).' },
                },
                {
                  name: 'longitude',
                  type: 'number',
                  defaultValue: 9.286583,
                  admin: { width: '33%', description: 'Office GPS longitude (e.g. 9.286583).' },
                },
                {
                  name: 'googleMapsUrl',
                  type: 'text',
                  defaultValue: 'https://maps.google.com/?q=4.154889,9.286583',
                  admin: { width: '34%', description: 'Direct link opened when visitors tap the map card.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Social Media',
          fields: [
            {
              name: 'socialLinks',
              type: 'array',
              admin: {
                initCollapsed: true,
                description: 'Displayed automatically in Header, Footer, and Share areas.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'X (Twitter)', value: 'twitter' },
                        { label: 'LinkedIn', value: 'linkedin' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'WhatsApp', value: 'whatsapp' },
                        { label: 'TikTok', value: 'tiktok' },
                        { label: 'Telegram', value: 'telegram' },
                      ],
                      admin: { width: '40%' },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      required: true,
                      admin: { width: '60%', placeholder: 'https://...' },
                    },
                  ],
                },
                iconField({
                  name: 'icon',
                  label: 'Social Icon',
                  defaultCategory: 'social',
                  description:
                    'Pick the social icon visually (defaults automatically to the chosen platform if left blank).',
                }),
              ],
            },
          ],
        },
        {
          label: 'Announcement Bar',
          fields: [
            {
              name: 'announcementBar',
              type: 'group',
              admin: {
                description:
                  'Optional slim banner at the very top of the website for urgent campaigns or back-to-school drives.',
              },
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Show Announcement Bar',
                  defaultValue: false,
                },
                {
                  name: 'message',
                  type: 'text',
                  admin: {
                    condition: (_, siblingData) => Boolean(siblingData?.enabled),
                    placeholder: 'e.g. Back-to-School Campaign 2026 is live — help equip 100+ orphans!',
                  },
                },
                {
                  type: 'row',
                  admin: {
                    condition: (_, siblingData) => Boolean(siblingData?.enabled),
                  },
                  fields: [
                    {
                      name: 'ctaLabel',
                      type: 'text',
                      defaultValue: 'Support Now',
                      admin: { width: '40%' },
                    },
                    {
                      name: 'ctaUrl',
                      type: 'text',
                      defaultValue: '/donate',
                      admin: { width: '60%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Email & Analytics',
          fields: [
            {
              name: 'emailSettings',
              type: 'group',
              admin: {
                description:
                  'Controls outgoing sender details (via Cloudflare Email Service on joyouscharity.org) and default admin recipients for website forms.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'fromAddress',
                      type: 'email',
                      defaultValue: 'notifications@joyouscharity.org',
                      admin: {
                        width: '50%',
                        description: 'Must use the joyouscharity.org domain onboarded on Cloudflare Email Sending.',
                      },
                    },
                    {
                      name: 'fromName',
                      type: 'text',
                      defaultValue: 'Joyous Charity Organization',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'adminNotificationEmails',
                  type: 'array',
                  label: 'Default Admin Notification Recipients',
                  admin: {
                    description:
                      'Email address(es) that receive beautifully structured admin alerts whenever Contact, Volunteer, or Partnership forms are submitted.',
                  },
                  fields: [
                    {
                      name: 'email',
                      type: 'email',
                      required: true,
                    },
                    {
                      name: 'label',
                      type: 'text',
                      admin: { placeholder: 'e.g. Main Office Inbox' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'googleAnalyticsId',
              type: 'text',
              defaultValue: 'G-V3XZTD8RE0',
              admin: {
                description: 'GA4 Measurement ID (preserves existing joyouscharity.org analytics history).',
              },
            },
          ],
        },
      ],
    },
  ],
}
