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
    beforeChange: [
      ({ data }) => {
        if (data?.camerpay?.paymentLinkUrl && !data.camerpay.paymentLinkCode) {
          const trimmed = String(data.camerpay.paymentLinkUrl).trim().replace(/\/+$/, '')
          const lastSegment = trimmed.split('/').pop()
          if (lastSegment && /^[A-Za-z0-9_-]{3,64}$/.test(lastSegment)) {
            data.camerpay.paymentLinkCode = lastSegment
          }
        }
        return data
      },
    ],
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
          label: 'CamerPay Gateway (camerpay.biz)',
          fields: [
            {
              name: 'camerpay',
              type: 'group',
              admin: {
                description:
                  'Online MTN MoMo, Orange Money, Visa/Mastercard (Stripe), and PayPal donations powered by CamerPay (https://camerpay.biz/docs/). API Bearer Token (CAMERPAY_TOKEN) and Webhook Secret (CAMERPAY_CALLBACK_SECRET) are stored safely in Cloudflare Worker Secrets — never in the database.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Enable Online CamerPay Checkout',
                      defaultValue: true,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mode',
                      type: 'select',
                      label: 'Active Mode (Matches Your CamerPay Token)',
                      defaultValue: 'sandbox',
                      options: [
                        { label: 'Sandbox / Test Mode', value: 'sandbox' },
                        { label: 'Live / Production Mode', value: 'live' },
                      ],
                      admin: {
                        width: '50%',
                        description:
                          'CamerPay uses https://camerpay.biz/api for both modes; ensure CAMERPAY_TOKEN matches this mode.',
                      },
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
                          'CamerPay processes amounts in integer XAF. USD gifts are converted using this rate before checkout.',
                      },
                    },
                    {
                      name: 'minimumAmountXaf',
                      type: 'number',
                      label: 'Minimum Donation (XAF)',
                      defaultValue: 500,
                      min: 350,
                      admin: {
                        width: '50%',
                        description:
                          'Must be at least 350 XAF when Stripe (Cards) or PayPal are enabled on CamerPay hosted checkout.',
                      },
                    },
                  ],
                },
                {
                  name: 'enabledMethods',
                  type: 'select',
                  hasMany: true,
                  label: 'Enabled CamerPay Checkout Methods',
                  defaultValue: ['mtn_momo', 'orange_money', 'stripe', 'paypal'],
                  options: [
                    { label: 'MTN Mobile Money (mtn_momo)', value: 'mtn_momo' },
                    { label: 'Orange Money (orange_money)', value: 'orange_money' },
                    { label: 'Visa / Mastercard via Stripe (stripe)', value: 'stripe' },
                    { label: 'PayPal via CamerPay (paypal)', value: 'paypal' },
                  ],
                  admin: {
                    description:
                      'Donors can pre-select a method or choose directly on CamerPay’s hosted checkout page.',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'paymentLinkUrl',
                      type: 'text',
                      label: 'General Fund CamerPay Payment Link URL',
                      admin: {
                        width: '70%',
                        placeholder: 'https://camerpay.biz/pay/...',
                        description:
                          'Direct CamerPay Donation Payment Link for the General Humanitarian Fund (used when a donor chooses General Fund or when a campaign has no dedicated link yet).',
                      },
                    },
                    {
                      name: 'paymentLinkCode',
                      type: 'text',
                      label: 'General Fund Link Code',
                      admin: {
                        width: '30%',
                        placeholder: 'Auto-extracted from URL',
                      },
                    },
                  ],
                },
                {
                  name: 'absorbMomoFees',
                  type: 'checkbox',
                  label: 'NGO Absorbs Mobile Money Customer Fees',
                  defaultValue: false,
                  admin: {
                    description:
                      'If checked, sends momo_customer_fees: false so donors are not charged extra Mobile Money fees.',
                  },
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
