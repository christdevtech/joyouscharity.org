import type { GlobalConfig } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { iconField } from '@/fields/icon'
import { createRevalidateGlobalHook } from '@/hooks/revalidateGlobal'

export const DonationSettings: GlobalConfig = {
  slug: 'donation-settings',
  label: 'Donation Settings',
  admin: {
    group: 'Site Configuration',
    description:
      'Edit all donation channels (PayPal, WorldRemit, MTN Mobile Money, Ecobank Cameroon), impact tiers, and FAQs in one place. Updates everywhere on the website automatically.',
  },
  access: {
    read: anyone,
    update: adminOrEditor,
  },
  hooks: {
    afterChange: [createRevalidateGlobalHook('global_donation-settings')],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero & Impact Tiers',
          fields: [
            {
              name: 'headline',
              type: 'text',
              defaultValue: 'Every Gift Brings a Smile & Lasting Change',
            },
            {
              name: 'subheadline',
              type: 'textarea',
              defaultValue:
                '100% of your generosity empowers orphans, youths, widows, and persons with disabilities across Cameroon with education, menstrual dignity, sustainable agriculture, and hope.',
            },
            {
              name: 'impactTiers',
              type: 'array',
              label: 'Suggested Impact Giving Tiers',
              admin: {
                initCollapsed: true,
                description: 'Show donors the tangible impact of common gift amounts.',
              },
              fields: [
                iconField({
                  name: 'icon',
                  label: 'Impact Icon',
                  defaultCategory: 'charity',
                  defaultValue: 'hand-heart',
                  description: 'Pick an icon representing what this donation funds.',
                }),
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'amount',
                      type: 'text',
                      required: true,
                      admin: { width: '30%', placeholder: 'e.g. $25' },
                    },
                    {
                      name: 'title',
                      type: 'text',
                      required: true,
                      admin: { width: '70%', placeholder: 'e.g. School Kit for 1 Child' },
                    },
                  ],
                },
                {
                  name: 'description',
                  type: 'textarea',
                  required: true,
                },
                {
                  name: 'featured',
                  type: 'checkbox',
                  label: 'Highlight as Most Popular',
                  defaultValue: false,
                },
              ],
            },
          ],
        },
        {
          label: 'CamPay Gateway (camerpay.biz)',
          fields: [
            {
              name: 'campay',
              type: 'group',
              admin: {
                description:
                  'Online MTN Mobile Money, Orange Money, and Card donations powered by CamPay (camerpay.biz). API keys and webhook secrets are stored safely in Cloudflare Worker Secrets (CAMPAY_PERMANENT_TOKEN / CAMPAY_WEBHOOK_KEY), never in the database.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Enable Online CamPay Donations',
                      defaultValue: true,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'environment',
                      type: 'select',
                      defaultValue: 'demo',
                      options: [
                        { label: 'Demo / Sandbox (demo.campay.net)', value: 'demo' },
                        { label: 'Live / Production (www.campay.net)', value: 'live' },
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'usdToXafRate',
                      type: 'number',
                      label: 'USD → XAF Exchange Rate',
                      defaultValue: 615,
                      min: 100,
                      admin: {
                        width: '50%',
                        description:
                          'Used to convert USD donation tiers into integer XAF amounts for CamPay mobile money checkout.',
                      },
                    },
                    {
                      name: 'minimumAmountXaf',
                      type: 'number',
                      label: 'Minimum Donation (XAF)',
                      defaultValue: 500,
                      min: 100,
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'enableDirectMobilePush',
                      type: 'checkbox',
                      label: 'Allow Direct MTN/Orange USSD Push',
                      defaultValue: true,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'enableHostedCheckout',
                      type: 'checkbox',
                      label: 'Allow Hosted Checkout (Card & Mobile)',
                      defaultValue: true,
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'PayPal (Online)',
          fields: [
            {
              name: 'paypal',
              type: 'group',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: true },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'businessEmail',
                      type: 'email',
                      defaultValue: 'info@joyouscharity.org',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'currencyCode',
                      type: 'text',
                      defaultValue: 'USD',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'itemName',
                      type: 'text',
                      defaultValue: 'Joyous Charity Donation',
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  name: 'customDonateUrl',
                  type: 'text',
                  admin: {
                    description:
                      'Optional: paste a modern PayPal Hosted Button or future Payment Gateway URL (Flutterwave/Stripe/Donorbox) to override the standard PayPal form.',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'WorldRemit (International)',
          fields: [
            {
              name: 'worldRemit',
              type: 'group',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'country', type: 'text', defaultValue: 'Cameroon', admin: { width: '50%' } },
                    {
                      name: 'receivingMethod',
                      type: 'text',
                      defaultValue: 'Mobile Money (MTN)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'recipientName',
                      type: 'text',
                      defaultValue: 'Atud Clovis Tendong',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'accountNumber',
                      type: 'text',
                      defaultValue: '+237 674 928 982',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'portalUrl',
                  type: 'text',
                  defaultValue: 'https://www.worldremit.com/en/cameroon',
                },
              ],
            },
          ],
        },
        {
          label: 'MTN Mobile Money (Local)',
          fields: [
            {
              name: 'mobileMoney',
              type: 'group',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: true },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'providerName',
                      type: 'text',
                      defaultValue: 'MTN Mobile Money (Cameroon)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'accountName',
                      type: 'text',
                      defaultValue: 'Atud Clovis Tendong',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'accountNumber',
                  type: 'text',
                  defaultValue: '674928982',
                  admin: { description: 'Displayed with a one-click Copy button.' },
                },
                {
                  name: 'instructions',
                  type: 'textarea',
                  defaultValue:
                    'Dial *126# on MTN Cameroon, choose Transfer Money, enter the number above, and confirm recipient name Atud Clovis Tendong.',
                },
              ],
            },
          ],
        },
        {
          label: 'Bank Wire (Ecobank)',
          fields: [
            {
              name: 'bankTransfer',
              type: 'group',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'bankName', type: 'text', defaultValue: 'ECOBANK CAMEROON', admin: { width: '50%' } },
                    { name: 'accountName', type: 'text', defaultValue: 'JOYOUS CHARITY', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'accountNumber', type: 'text', defaultValue: '31545011950', admin: { width: '50%' } },
                    { name: 'swiftCode', type: 'text', defaultValue: 'ECOCCMCX', admin: { width: '50%' } },
                  ],
                },
                {
                  name: 'iban',
                  type: 'text',
                  defaultValue: 'CM2110029260223154501195080',
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'bankCode', type: 'text', defaultValue: '10029', admin: { width: '33%' } },
                    { name: 'branchCode', type: 'text', defaultValue: '26022', admin: { width: '33%' } },
                    { name: 'ribKey', type: 'text', defaultValue: '80', admin: { width: '34%' } },
                  ],
                },
                {
                  name: 'bankAddress',
                  type: 'textarea',
                  defaultValue:
                    'Ecobank Cameroon S.A., Immeuble Champagne Plaza, rue Ivy French Bonanjo / B.P. 582 Douala, Cameroon',
                },
              ],
            },
          ],
        },
        {
          label: 'Confirmation & FAQs',
          fields: [
            {
              name: 'whatsappConfirmationMessage',
              type: 'text',
              defaultValue:
                'Hello Joyous Charity! I just made a donation and would like to share my confirmation details.',
              admin: {
                description: 'Pre-filled message when donors click "Confirm via WhatsApp".',
              },
            },
            {
              name: 'faqs',
              type: 'array',
              label: 'Donation Frequently Asked Questions',
              admin: { initCollapsed: true },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true },
              ],
            },
          ],
        },
      ],
    },
  ],
}
