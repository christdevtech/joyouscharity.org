import type { Plugin } from 'payload'
import { revalidateTag } from 'next/cache'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { searchPlugin } from '@payloadcms/plugin-search'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { r2Storage } from '@payloadcms/storage-r2'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { adminOrEditor, anyone } from '@/access'
import { createRevalidateAfterChange, createRevalidateAfterDelete } from '@/hooks/revalidateCollection'
import { purgeEdgeCachePaths } from '@/lib/cache/edgeCache'
import { getPublicR2BaseUrl } from '@/lib/utils'
import {
  buildDualFormEmails,
  resolveAdminRecipients,
  resolveEmailBrand,
  resolveEmailSender,
  type EmailFieldItem,
} from '@/utilities/emailTemplates'

const getSiteUrl = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(/\/$/, '')

export const buildPlugins = (env: { R2: R2Bucket; R2_PRIVATE: R2Bucket }): Plugin[] => {
  const r2PublicUrl = getPublicR2BaseUrl()
  const publicR2CollectionConfig = r2PublicUrl
    ? {
        disablePayloadAccessControl: true as const,
        generateFileURL: ({ filename, prefix }: { filename: string; prefix?: string }) => {
          const cleanPrefix = prefix ? prefix.replace(/^\/+|\/+$/g, '') : ''
          const key = cleanPrefix ? `${cleanPrefix}/${filename}` : filename
          return `${r2PublicUrl}/${key.split('/').map(encodeURIComponent).join('/')}`
        },
      }
    : true

  return [
    // 1. Public R2 Bucket for Media (images + field videos) & Documents (public PDFs)
    //    Served directly from `media.joyouscharity.org` in production (zero Worker proxy overhead)
    r2Storage({
      bucket: env.R2,
      collections: {
        media: publicR2CollectionConfig,
        documents: publicR2CollectionConfig,
      },
    }),

  // 2. Isolated Private R2 Bucket strictly for Volunteer CVs & Applicant Photos
  r2Storage({
    bucket: env.R2_PRIVATE,
    collections: {
      'application-files': true,
    },
  }),

  // 3. SEO Plugin — Joyous Charity defaults
  seoPlugin({
    generateTitle: ({ doc }) => {
      const title = (doc as { title?: string; name?: string })?.title || (doc as { name?: string })?.name
      return title
        ? `${title} | Joyous Charity Organization`
        : "Joyous Charity Organization — Let's Smile Together"
    },
    generateURL: ({ doc, collectionSlug }) => {
      const url = getSiteUrl()
      const slug = (doc as { slug?: string })?.slug
      if (!slug || (collectionSlug === 'pages' && slug === 'home')) return url
      const prefixMap: Record<string, string> = {
        pages: '',
        programs: '/programs',
        posts: '/news',
        reports: '/reports',
        'team-members': '/team',
      }
      const prefix = prefixMap[collectionSlug || ''] ?? ''
      return `${url}${prefix}/${slug}`
    },
  }),

  // 4. CMS-Editable Redirects across all public collections
  redirectsPlugin({
    collections: ['pages', 'programs', 'posts', 'reports', 'team-members'],
    overrides: {
      admin: {
        group: 'Site Configuration',
        description:
          'Manage permanent URL redirects without touching code. Old WordPress links are preserved automatically.',
      },
      access: {
        read: anyone,
        create: adminOrEditor,
        update: adminOrEditor,
        delete: adminOrEditor,
      },
      hooks: {
        afterChange: [
          async ({ doc, previousDoc, req: { payload, context } }) => {
            if (!context.disableRevalidate) {
              try {
                revalidateTag('redirects', 'max')
              } catch (err) {
                payload.logger.warn(
                  `Skipped redirects tag revalidation outside request context: ${err instanceof Error ? err.message : String(err)}`,
                )
              }
              const purgeTargets = [
                (doc as { from?: string })?.from,
                (previousDoc as { from?: string })?.from,
              ].filter((p): p is string => Boolean(p))
              if (purgeTargets.length > 0) {
                await purgeEdgeCachePaths(purgeTargets)
              }
            }
            return doc
          },
        ],
        afterDelete: [
          async ({ doc, req: { payload, context } }) => {
            if (!context.disableRevalidate) {
              try {
                revalidateTag('redirects', 'max')
              } catch (err) {
                payload.logger.warn(
                  `Skipped redirects tag revalidation outside request context: ${err instanceof Error ? err.message : String(err)}`,
                )
              }
              const fromPath = (doc as { from?: string })?.from
              if (fromPath) {
                await purgeEdgeCachePaths([fromPath])
              }
            }
            return doc
          },
        ],
      },
    },
  }),

  // 5. Nested Categories
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((acc, doc) => `${acc}/${doc.slug}`, ''),
  }),

  // 6. Site-Wide Global Search across all public content
  searchPlugin({
    collections: ['pages', 'programs', 'posts', 'reports', 'team-members'],
    searchOverrides: {
      admin: {
        group: 'Site Configuration',
        description: 'Auto-synced search index powering the site-wide Ctrl+K search bar.',
      },
      fields: ({ defaultFields }) => [
        ...defaultFields,
        {
          name: 'slug',
          type: 'text',
          index: true,
          admin: { readOnly: true },
        },
        {
          name: 'excerpt',
          type: 'textarea',
          admin: { readOnly: true },
        },
        {
          name: 'categoryLabel',
          type: 'text',
          admin: { readOnly: true },
        },
      ],
    },
    beforeSync: ({ originalDoc, searchDoc }) => {
      const doc = originalDoc as Record<string, unknown>
      const collection = searchDoc.doc?.relationTo
      const title = String(doc.title || doc.name || searchDoc.title || '')
      const excerpt = String(
        doc.summary ||
          doc.excerpt ||
          doc.bio ||
          (doc.meta as { description?: string } | undefined)?.description ||
          '',
      ).slice(0, 260)

      const categoryLabelMap: Record<string, string> = {
        pages: 'Page',
        programs: doc.isFundraisingOpen ? 'Active Fundraising' : 'Program',
        posts: 'News & Story',
        reports: 'Report & Newsletter',
        'team-members': 'Team & Ambassador',
      }

      return {
        ...searchDoc,
        title,
        slug: String(doc.slug || ''),
        excerpt,
        categoryLabel: categoryLabelMap[collection || ''] || 'Content',
      }
    },
  }),

  // 7. Form Builder + Automatic Dual Branded Emails (Submitter Confirmation + Admin Alert)
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      admin: {
        group: 'Engagement & Giving',
        description:
          'Build Contact, Partnership, or Newsletter forms. Configure destination admin emails and auto-reply wording below.',
      },
      hooks: {
        afterChange: [
          createRevalidateAfterChange({
            pathPrefix: '',
            listPaths: ['/contact', '/'],
            tag: 'forms',
          }),
        ],
        afterDelete: [
          createRevalidateAfterDelete({
            pathPrefix: '',
            listPaths: ['/contact', '/'],
            tag: 'forms',
          }),
        ],
      },
      fields: ({ defaultFields }) => [
        ...defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  FixedToolbarFeature(),
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                ],
              }),
            }
          }
          return field
        }),
        {
          name: 'sendDualBrandedEmails',
          type: 'checkbox',
          label: 'Send Dual Branded Joyous Charity Emails (Submitter Confirmation + Admin Alert)',
          defaultValue: true,
          admin: {
            description:
              'Automatically sends a beautifully structured confirmation email to the submitter and a detailed summary email (with Reply-To) to the admin recipients below.',
          },
        },
        {
          name: 'confirmationEmailIntro',
          type: 'textarea',
          label: 'Submitter Confirmation Email Message',
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.sendDualBrandedEmails),
            placeholder:
              'Thank you for contacting Joyous Charity! We have received your message and our team will reply soon.',
          },
        },
        {
          name: 'adminNotificationEmails',
          type: 'array',
          label: 'Form Admin Destination Emails (Optional Override)',
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.sendDualBrandedEmails),
            description:
              'Leave empty to use the Default Admin Notification Recipients from Site Settings (info@joyouscharity.org).',
          },
          fields: [
            { name: 'email', type: 'email', required: true },
            { name: 'label', type: 'text', admin: { placeholder: 'e.g. Partnerships Lead' } },
          ],
        },
      ],
    },
    formSubmissionOverrides: {
      admin: {
        group: 'Engagement & Giving',
        description: 'All messages submitted through website forms (Contact, Partnerships, Newsletter).',
      },
      hooks: {
        afterChange: [
          async ({ doc, operation, req }) => {
            if (operation !== 'create' || req.context?.skipEmail) return doc

            try {
              const formId =
                typeof doc.form === 'object' && doc.form !== null ? doc.form.id : doc.form
              if (!formId) return doc

              const formDoc = (await req.payload.findByID({
                collection: 'forms',
                id: formId,
                depth: 0,
                req,
              })) as unknown as {
                title?: string
                sendDualBrandedEmails?: boolean
                confirmationEmailIntro?: string
                adminNotificationEmails?: { email?: string }[]
              }

              if (!formDoc || formDoc.sendDualBrandedEmails === false) return doc

              const siteSettings = await req.payload.findGlobal({
                slug: 'site-settings',
                depth: 1,
                req,
              })

              const rawData = Array.isArray(doc.submissionData)
                ? (doc.submissionData as { field?: string; value?: string }[])
                : []

              const fields: EmailFieldItem[] = rawData
                .filter((row) => row.field && row.value !== undefined)
                .map((row) => ({
                  label: String(row.field)
                    .replace(/[-_]/g, ' ')
                    .replace(/\b\w/g, (c) => c.toUpperCase()),
                  value: String(row.value || ''),
                }))

              const emailEntry = rawData.find((r) => /email/i.test(String(r.field || '')))
              const nameEntry = rawData.find((r) =>
                /^(full[_-]?name|name|first[_-]?name)$/i.test(String(r.field || '')),
              )
              const submitterEmail = emailEntry?.value?.trim() || undefined
              const submitterName = nameEntry?.value?.trim() || undefined

              const siteUrl = getSiteUrl()
              const formTitle = formDoc.title || 'Website Inquiry'
              const brand = resolveEmailBrand(siteSettings, siteUrl)
              const from = resolveEmailSender(siteSettings)

              const emails = buildDualFormEmails({
                formTitle,
                submitterName,
                submitterEmail,
                fields,
                confirmationMessage: formDoc.confirmationEmailIntro || undefined,
                adminSubmissionUrl: `${siteUrl}/admin/collections/form-submissions/${doc.id}`,
                siteUrl,
                siteSettings,
              })

              // Resolve admin destination emails (form override → SiteSettings → fallback)
              const targetAdmins = resolveAdminRecipients(
                siteSettings,
                formDoc.adminNotificationEmails,
              )

              // 1. Confirmation email to the person who filled out the form
              if (submitterEmail) {
                await req.payload.sendEmail({
                  from,
                  replyTo: { address: brand.email, name: brand.orgName },
                  to: submitterEmail,
                  subject: `Thank you for contacting ${brand.shortName} — ${formTitle}`,
                  html: emails.submitter.html,
                  text: emails.submitter.text,
                })
              }

              // 2. Structured notification email to configured Admin destination(s)
              await req.payload.sendEmail({
                from,
                to: targetAdmins,
                ...(submitterEmail
                  ? { replyTo: { address: submitterEmail, name: submitterName || submitterEmail } }
                  : {}),
                subject: `[${formTitle}] New submission${submitterName ? ` from ${submitterName}` : ''}`,
                html: emails.admin.html,
                text: emails.admin.text,
              })
            } catch (err) {
              req.payload.logger.error(
                `Dual email dispatch failed for form-submission #${doc.id}: ${err instanceof Error ? err.message : String(err)}`,
              )
            }

            return doc
          },
        ],
      },
    },
  }),

  // 8. Disable document locking on Cloudflare D1 to avoid SQLite's 100-variable bind limit
  //    (Payload's polymorphic payload_locked_documents query binds collections x page_limit params > 100)
  (incomingConfig) => ({
    ...incomingConfig,
    collections: (incomingConfig.collections || []).map((col) => ({
      ...col,
      lockDocuments: false,
    })),
    globals: (incomingConfig.globals || []).map((glob) => ({
      ...glob,
      lockDocuments: false,
    })),
  }),
  ]
}
