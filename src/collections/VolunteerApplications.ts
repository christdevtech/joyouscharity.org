import type { CollectionConfig } from 'payload'
import { adminOnly, adminOrEditor } from '@/access'
import {
  buildDualVolunteerEmails,
  resolveAdminRecipients,
  resolveEmailBrand,
  resolveEmailSender,
} from '@/utilities/emailTemplates'

export const VOLUNTEER_AREAS = [
  'Accountant',
  'Agricultural Expert',
  'Auditor',
  'Brand Ambassador',
  'Counselor / Psychologist',
  'Educationist / Teacher',
  'Facilitator',
  'Fundraising Manager',
  'General Event Organizer',
  'Grant Writer',
  'Medical Practitioner',
  'Missionary / Prayer & Gospel Minister',
  'News Reporter / Writer',
  'Office Administrator',
  'Personality Developer',
  'Project Writer',
  'Outreach Manager',
  'Recruitment Officer',
  'Researcher & Social Media Expert',
  'Solicitor / Legal Advisor',
  'Survey & Evaluation Personnel',
  'Trainer / Mentor',
  'Video & Picture Editor',
] as const

export const VolunteerApplications: CollectionConfig = {
  slug: 'volunteer-applications',
  labels: {
    singular: 'Volunteer Application',
    plural: 'Volunteer Applications',
  },
  admin: {
    group: 'Engagement & Giving',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'volunteerArea', 'country', 'reviewStatus', 'createdAt'],
    description:
      'Applications submitted via the Volunteer & Membership form. Uploaded Photos and CVs live in the private R2 bucket (Application Files) and are never public.',
  },
  access: {
    read: adminOrEditor,
    create: adminOrEditor, // Public submissions enter via validated /api/volunteer/apply endpoint
    update: adminOrEditor,
    delete: adminOnly,
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create' || req.context?.skipEmail) return doc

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

          const emails = buildDualVolunteerEmails({
            applicantName: doc.fullName,
            applicantEmail: doc.email,
            volunteerArea: doc.volunteerArea,
            country: doc.country,
            phone: doc.phone,
            qualification: doc.highestQualification || undefined,
            motivation: doc.motivation || undefined,
            hasCV: Boolean(doc.cvFile),
            hasPhoto: Boolean(doc.photoFile),
            applicationId: doc.id,
            adminReviewUrl: `${siteUrl}/admin/collections/volunteer-applications/${doc.id}`,
            siteUrl,
            siteSettings,
          })

          const targetAdmins = resolveAdminRecipients(siteSettings)

          // 1. Submitter confirmation email
          await req.payload.sendEmail({
            from,
            replyTo: { address: brand.email, name: brand.orgName },
            to: doc.email,
            subject: `We Received Your Volunteer Application — ${brand.shortName} (#JCO-VOL-${doc.id})`,
            html: emails.submitter.html,
            text: emails.submitter.text,
          })

          // 2. Admin notification email with Reply-To set to applicant
          await req.payload.sendEmail({
            from,
            to: targetAdmins,
            replyTo: { address: doc.email, name: doc.fullName },
            subject: `[Volunteer Application] ${doc.fullName} — ${doc.volunteerArea}`,
            html: emails.admin.html,
            text: emails.admin.text,
          })
        } catch (err) {
          req.payload.logger.error(
            `Volunteer application email dispatch failed for #${doc.id}: ${err instanceof Error ? err.message : String(err)}`,
          )
        }

        return doc
      },
    ],
  },
  fields: [
    {
      name: 'reviewStatus',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New Application', value: 'new' },
        { label: 'Under Review', value: 'reviewing' },
        { label: 'Approved / Onboarded', value: 'approved' },
        { label: 'Waitlisted', value: 'waitlisted' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Private team notes (never visible to applicants).',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'fullName', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'email', type: 'email', required: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', required: true, admin: { width: '34%' } },
        { name: 'country', type: 'text', required: true, admin: { width: '33%' } },
        { name: 'address', type: 'text', admin: { width: '33%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'age', type: 'number', min: 16, max: 100, admin: { width: '25%' } },
        {
          name: 'sex',
          type: 'select',
          options: [
            { label: 'Male', value: 'male' },
            { label: 'Female', value: 'female' },
            { label: 'Prefer not to say', value: 'unspecified' },
          ],
          admin: { width: '25%' },
        },
        {
          name: 'maritalStatus',
          type: 'select',
          options: [
            { label: 'Single', value: 'single' },
            { label: 'Married', value: 'married' },
            { label: 'Divorced', value: 'divorced' },
            { label: 'Widowed', value: 'widowed' },
          ],
          admin: { width: '25%' },
        },
        { name: 'highestQualification', type: 'text', admin: { width: '25%' } },
      ],
    },
    {
      name: 'volunteerArea',
      type: 'select',
      required: true,
      options: VOLUNTEER_AREAS.map((area) => ({ label: area, value: area })),
    },
    {
      name: 'motivation',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'hasPriorNgoExperience',
          type: 'checkbox',
          label: 'Has Prior NGO Experience',
          defaultValue: false,
          admin: { width: '34%' },
        },
        { name: 'previousNgoName', type: 'text', admin: { width: '33%' } },
        { name: 'previousNgoRole', type: 'text', admin: { width: '33%' } },
      ],
    },
    {
      name: 'statementOnJoyousCharity',
      type: 'textarea',
      label: 'Statement on Joyous Charity',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'isLeaderElsewhere',
          type: 'checkbox',
          label: 'Founder / Leader Elsewhere',
          defaultValue: false,
          admin: { width: '50%' },
        },
        { name: 'referralSource', type: 'text', label: 'How They Heard About JCO', admin: { width: '50%' } },
      ],
    },
    {
      name: 'agreedToRules',
      type: 'checkbox',
      required: true,
      defaultValue: false,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'photoFile',
          type: 'relationship',
          relationTo: 'application-files',
          label: 'Applicant Photo (Private R2)',
          admin: { width: '50%' },
        },
        {
          name: 'cvFile',
          type: 'relationship',
          relationTo: 'application-files',
          label: 'CV / Resume (Private R2)',
          admin: { width: '50%' },
        },
      ],
    },
  ],
  timestamps: true,
}
