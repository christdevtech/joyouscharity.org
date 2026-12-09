import type { Block } from 'payload'
import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

/**
 * Inline Image Cluster Gallery block inside Lexical rich text (Posts & Programs).
 * Automatically renders on the frontend as an interactive Zoom Lightbox Gallery!
 */
export const InlineGalleryBlock: Block = {
  slug: 'inlineGallery',
  labels: {
    singular: 'Photo Gallery (Lightbox)',
    plural: 'Photo Galleries (Lightbox)',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      admin: {
        placeholder: 'Optional gallery heading (e.g. Moments from Dorcas Orphanage)',
      },
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'mosaic',
      options: [
        { label: 'Smart Mosaic (Adaptive Bento)', value: 'mosaic' },
        { label: '2-Column Grid', value: 'grid-2' },
        { label: '3-Column Grid', value: 'grid-3' },
        { label: 'Masonry Columns', value: 'masonry' },
      ],
    },
    {
      name: 'images',
      type: 'array',
      required: true,
      minRows: 1,
      admin: {
        initCollapsed: false,
        description:
          'Add 2 or more photos to render a clickable cluster gallery with full zoom & keyboard/touch lightbox navigation.',
      },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
          admin: { placeholder: 'Optional caption shown inside the Lightbox' },
        },
      ],
    },
  ],
}

/** Inline Field Video block (R2 MP4 or YouTube embed) inside Lexical rich text */
export const InlineVideoBlock: Block = {
  slug: 'inlineVideo',
  labels: {
    singular: 'Video (Field MP4 or YouTube)',
    plural: 'Videos',
  },
  fields: [
    {
      name: 'source',
      type: 'select',
      defaultValue: 'upload',
      required: true,
      options: [
        { label: 'Uploaded Field MP4 (Media Library)', value: 'upload' },
        { label: 'YouTube / External Video URL', value: 'youtube' },
      ],
    },
    {
      name: 'videoFile',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (_, siblingData) => siblingData?.source === 'upload',
      },
    },
    {
      name: 'videoUrl',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.source === 'youtube',
        placeholder: 'https://www.youtube.com/watch?v=...',
      },
    },
    {
      name: 'caption',
      type: 'text',
    },
  ],
}

/** Inline Callout / Highlight Banner inside Lexical rich text */
export const InlineCalloutBlock: Block = {
  slug: 'inlineCallout',
  labels: {
    singular: 'Highlight Callout',
    plural: 'Highlight Callouts',
  },
  fields: [
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'merlot',
      options: [
        { label: 'Merlot (Highlight)', value: 'merlot' },
        { label: 'Green (Impact / Good News)', value: 'green' },
        { label: 'Gold (Important Note)', value: 'gold' },
      ],
    },
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
    },
  ],
}

/** Rich Lexical editor with inline Lightbox Gallery, Video, and Callout blocks */
export const richPostLexical = lexicalEditor({
  features: ({ rootFeatures }) => [
    ...rootFeatures,
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BlocksFeature({ blocks: [InlineGalleryBlock, InlineVideoBlock, InlineCalloutBlock] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
    HorizontalRuleFeature(),
  ],
})
