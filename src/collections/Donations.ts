import type { CollectionConfig } from 'payload'
import { adminOnly, adminOrEditor } from '@/access'
import {
  buildDualDonationEmails,
  resolveAdminRecipients,
  resolveEmailBrand,
  resolveEmailSender,
} from '@/utilities/emailTemplates'

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  'camerpay-mtn': 'CamerPay — MTN Mobile Money',
  'camerpay-orange': 'CamerPay — Orange Money',
  'camerpay-stripe': 'CamerPay — Visa / Mastercard',
  'camerpay-paypal': 'CamerPay — PayPal',
  'camerpay-hosted': 'CamerPay — Online Checkout',
  paypal: 'PayPal (Direct)',
  worldremit: 'WorldRemit',
  'mtn-momo-manual': 'MTN Mobile Money (Direct)',
  'bank-transfer': 'Ecobank Bank Transfer',
  'offline-cash': 'Offline / In-Person Gift',
}

export const Donations: CollectionConfig = {
  slug: 'donations',
  labels: {
    singular: 'Donation',
    plural: 'Donations & Receipts',
  },
  admin: {
    group: 'Engagement & Giving',
    useAsTitle: 'reference',
    defaultColumns: [
      'reference',
      'donorName',
      'campaign',
      'amountUsd',
      'paymentMethod',
      'status',
      'createdAt',
    ],
    description:
      'Complete ledger of online CamerPay (camerpay.biz) donations AND manually recorded offline/bank/MoMo gifts. Marking a donation as "Completed" automatically updates the linked Fundraising Campaign progress bar and sends receipt emails.',
  },
  access: {
    read: adminOrEditor,
    create: adminOrEditor,
    update: adminOrEditor,
    delete: adminOnly,
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (req.context?.skipDonationSync) return doc

        const justCompleted =
          doc.status === 'completed' &&
          (operation === 'create' || previousDoc?.status !== 'completed')

        if (!justCompleted) return doc

        // 1. Update linked Fundraising Campaign progress totals (threading `req` per Payload guidelines)
        const campaignId =
          typeof doc.campaign === 'object' && doc.campaign !== null ? doc.campaign.id : doc.campaign

        let campaignTitle = 'General Humanitarian Fund'

        if (campaignId) {
          try {
            const campaignDoc = await req.payload.findByID({
              collection: 'programs',
              id: campaignId,
              depth: 0,
              req,
            })

            if (campaignDoc) {
              campaignTitle = campaignDoc.title || campaignTitle
              const addUsd = Number(doc.amountUsd || 0)
              const currentRaised = Number(campaignDoc.amountRaised || 0)
              const currentDonors = Number(campaignDoc.donorCount || 0)

              await req.payload.update({
                collection: 'programs',
                id: campaignId,
                data: {
                  amountRaised: Math.round((currentRaised + addUsd) * 100) / 100,
                  donorCount: currentDonors + 1,
                },
                context: { skipDonationSync: true },
                req,
              })
            }
          } catch (err) {
            req.payload.logger.error(
              `Failed updating campaign totals for donation ${doc.id}: ${err instanceof Error ? err.message : String(err)}`,
            )
          }
        }

        // 2. Dispatch dual branded Receipt (Donor) + Alert (Admin) emails once
        if (!doc.receiptSent) {
          try {
            const siteSettings = await req.payload.findGlobal({
              slug: 'site-settings',
              depth: 1,
              req,
            })

            const siteUrl = (
              process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org'
            ).replace(/\/$/, '')
            const brand = resolveEmailBrand(siteSettings, siteUrl)
            const from = resolveEmailSender(siteSettings)

            const amountDisplay =
              doc.currency === 'XAF' && doc.amountXaf
                ? `${Number(doc.amountXaf).toLocaleString()} XAF (~$${Number(doc.amountUsd || 0).toFixed(2)} USD)`
                : `$${Number(doc.amountUsd || 0).toFixed(2)} USD${doc.amountXaf ? ` (${Number(doc.amountXaf).toLocaleString()} XAF)` : ''}`

            const emails = buildDualDonationEmails({
              donorName: doc.donorName || 'Generous Supporter',
              donorEmail: doc.donorEmail || undefined,
              campaignTitle,
              amountDisplay,
              paymentMethod: PAYMENT_METHOD_LABELS[doc.paymentMethod] || doc.paymentMethod,
              reference: doc.reference,
              donorMessage: doc.donorMessage || undefined,
              adminDonationUrl: `${siteUrl}/admin/collections/donations/${doc.id}`,
              siteUrl,
              siteSettings,
            })

            const targetAdmins = resolveAdminRecipients(siteSettings)

            // Donor receipt email
            if (doc.donorEmail) {
              await req.payload.sendEmail({
                from,
                replyTo: { address: brand.email, name: brand.orgName },
                to: doc.donorEmail,
                subject: `Thank you for your ${amountDisplay} gift — ${brand.shortName}`,
                html: emails.submitter.html,
                text: emails.submitter.text,
              })
            }

            // Admin notification email
            await req.payload.sendEmail({
              from,
              to: targetAdmins,
              ...(doc.donorEmail
                ? { replyTo: { address: doc.donorEmail, name: doc.donorName || doc.donorEmail } }
                : {}),
              subject: `[Donation] ${amountDisplay} for ${campaignTitle} (${doc.donorName || 'Supporter'})`,
              html: emails.admin.html,
              text: emails.admin.text,
            })

            await req.payload.update({
              collection: 'donations',
              id: doc.id,
              data: { receiptSent: true },
              context: { skipDonationSync: true },
              req,
            })
          } catch (err) {
            req.payload.logger.error(
              `Failed dispatching donation emails for ${doc.id}: ${err instanceof Error ? err.message : String(err)}`,
            )
          }
        }

        return doc
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'reference',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { width: '50%', description: 'Unique internal receipt reference (e.g. JCO-DON-...).' },
        },
        {
          name: 'externalReference',
          type: 'text',
          index: true,
          admin: { width: '50%', description: 'CamerPay transaction UUID / PayPal / Bank reference.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'campaign',
          type: 'relationship',
          relationTo: 'programs',
          admin: {
            width: '50%',
            description: 'Leave blank for General Humanitarian Fund, or pick a specific fundraising campaign.',
          },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Processing', value: 'processing' },
            { label: 'Completed (Verified)', value: 'completed' },
            { label: 'Failed', value: 'failed' },
            { label: 'Cancelled', value: 'cancelled' },
            { label: 'Refunded', value: 'refunded' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'donorName', type: 'text', required: true, admin: { width: '34%' } },
        { name: 'donorEmail', type: 'email', admin: { width: '33%' } },
        { name: 'donorPhone', type: 'text', admin: { width: '33%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'amountUsd',
          type: 'number',
          label: 'Amount (USD)',
          required: true,
          min: 0.5,
          admin: { width: '34%' },
        },
        {
          name: 'amountXaf',
          type: 'number',
          label: 'Amount (XAF)',
          min: 0,
          admin: { width: '33%' },
        },
        {
          name: 'currency',
          type: 'select',
          required: true,
          defaultValue: 'USD',
          options: [
            { label: 'USD ($)', value: 'USD' },
            { label: 'XAF (FCFA)', value: 'XAF' },
          ],
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'paymentMethod',
      type: 'select',
      required: true,
      defaultValue: 'camerpay-hosted',
      options: [
        { label: 'CamerPay — Hosted Checkout (Any Method)', value: 'camerpay-hosted' },
        { label: 'CamerPay — MTN Mobile Money', value: 'camerpay-mtn' },
        { label: 'CamerPay — Orange Money', value: 'camerpay-orange' },
        { label: 'CamerPay — Visa / Mastercard (Stripe)', value: 'camerpay-stripe' },
        { label: 'CamerPay — PayPal', value: 'camerpay-paypal' },
        { label: 'PayPal (Direct)', value: 'paypal' },
        { label: 'WorldRemit', value: 'worldremit' },
        { label: 'MTN Mobile Money (Direct Manual)', value: 'mtn-momo-manual' },
        { label: 'Ecobank Bank Wire', value: 'bank-transfer' },
        { label: 'Offline / Cash Donation', value: 'offline-cash' },
      ],
    },
    {
      name: 'isSandbox',
      type: 'checkbox',
      label: 'Sandbox Test Transaction',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Flagged automatically for CamerPay sandbox transactions.',
      },
    },
    {
      name: 'webhookIdempotencyKey',
      type: 'text',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Last processed CamerPay Idempotency-Key header for deduplication.',
      },
    },
    {
      name: 'donorMessage',
      type: 'textarea',
    },
    {
      name: 'isAnonymous',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'receiptSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Automatically checked once donor receipt & admin emails are sent.',
      },
    },
  ],
  timestamps: true,
}
