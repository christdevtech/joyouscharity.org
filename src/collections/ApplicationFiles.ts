import type { CollectionConfig } from 'payload'
import { adminOnly, adminOrEditor } from '@/access'

/**
 * Private Upload Collection stored on the isolated `R2_PRIVATE` bucket.
 * Holds Volunteer Applicant Photos & CVs/Resumes.
 *
 * SECURITY: Unauthenticated public visitors can NEVER read or list these files.
 * Public applicants upload strictly via our server-side `/api/volunteer/apply`
 * endpoint which enforces Turnstile, file-size (<= 5 MB), and MIME validation.
 */
export const ApplicationFiles: CollectionConfig = {
  slug: 'application-files',
  labels: {
    singular: 'Private Application File',
    plural: 'Private Application Files',
  },
  admin: {
    group: 'Media & Files',
    useAsTitle: 'applicantLabel',
    defaultColumns: ['applicantLabel', 'fileKind', 'filename', 'createdAt'],
    description:
      'PRIVATE bucket (R2_PRIVATE) for Volunteer CVs and Applicant Photos. Accessible only to logged-in Admins and Editors.',
  },
  access: {
    read: adminOrEditor,
    create: adminOrEditor,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'applicantLabel',
      type: 'text',
      required: true,
      admin: { description: 'Applicant name & file purpose (e.g. Jane Doe — CV).' },
    },
    {
      name: 'fileKind',
      type: 'select',
      required: true,
      defaultValue: 'cv',
      options: [
        { label: 'CV / Resume', value: 'cv' },
        { label: 'Applicant Photo', value: 'photo' },
        { label: 'Other Supporting Document', value: 'other' },
      ],
    },
  ],
  upload: {
    crop: false,
    focalPoint: false,
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'image/webp',
    ],
  },
}
