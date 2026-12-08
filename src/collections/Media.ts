import type { CollectionConfig } from 'payload'
import { adminOrEditor, anyone, authenticated } from '@/access'

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  admin: {
    group: 'Media & Files',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'],
    description:
      'Public photos and field videos stored on Cloudflare R2. Always provide clear Alt Text for accessibility and SEO.',
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: adminOrEditor,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description: 'Short description of the photo or video for screen readers and search engines.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      admin: {
        description: 'Optional caption displayed beneath the image in Lightbox galleries.',
      },
    },
    {
      name: 'showInPublicGallery',
      type: 'checkbox',
      label: 'Feature in Public Photo Gallery (/gallery)',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'galleryCategory',
      type: 'select',
      admin: {
        position: 'sidebar',
        condition: (_, siblingData) => Boolean(siblingData?.showInPublicGallery),
      },
      options: [
        { label: 'Education & Scholarships', value: 'education' },
        { label: 'Orphanage Outreach', value: 'orphanages' },
        { label: 'Free Pads & Health', value: 'health' },
        { label: 'Agriculture & Sustainability', value: 'agriculture' },
        { label: 'Women & Community Empowerment', value: 'empowerment' },
        { label: 'Disability Inclusion', value: 'disability' },
        { label: 'Events & Partnerships', value: 'events' },
      ],
    },
  ],
  upload: {
    // Sharp native bindings are not supported inside Cloudflare Workers (workerd);
    // responsive WebP/AVIF resizing is handled at the edge via Cloudflare Image Transformations.
    crop: false,
    focalPoint: false,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif', 'video/mp4'],
  },
}
