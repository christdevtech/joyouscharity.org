import type { Block } from 'payload'
import { richPostLexical } from '@/fields/defaultLexical'
import { iconField } from '@/fields/icon'
import { linkField } from '@/fields/link'

/** 1. Elevated Hero Block with single-view presets OR multi-slide animated slideshow */
export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero Section', plural: 'Hero Sections' },
  fields: [
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'mission',
      required: true,
      options: [
        { label: 'Mission Slideshow (Multi-Slide Animated Carousel)', value: 'slideshow' },
        { label: 'Mission Hero (Single View + Animated Shapes + Photo Collage)', value: 'mission' },
        { label: 'Editorial Page Banner (Clean Header for Inner Pages)', value: 'banner' },
        { label: 'Split Spotlight (Text Left + Media Right)', value: 'split' },
      ],
    },
    {
      name: 'autoplaySeconds',
      type: 'number',
      label: 'Autoplay Interval (Seconds)',
      defaultValue: 6,
      min: 0,
      max: 20,
      admin: {
        condition: (_, siblingData) => siblingData?.variant === 'slideshow',
        description: 'Seconds before advancing to the next slide automatically (set to 0 for manual navigation only).',
      },
    },
    {
      name: 'slides',
      type: 'array',
      label: 'Hero Slides',
      minRows: 1,
      maxRows: 8,
      admin: {
        condition: (_, siblingData) => siblingData?.variant === 'slideshow',
        initCollapsed: true,
        description:
          'Add 2–6 slides to showcase Joyous Charity’s mission, active fundraising drives, and field impact.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'tabLabel',
              type: 'text',
              label: 'Slide Tab Label',
              admin: {
                width: '40%',
                placeholder: 'e.g. Back to School',
                description: 'Short label shown on the interactive slide switcher.',
              },
            },
            {
              name: 'eyebrow',
              type: 'text',
              admin: {
                width: '60%',
                placeholder: "e.g. Yearly Fundraising · $10,000 Goal",
              },
            },
          ],
        },
        {
          name: 'headline',
          type: 'text',
          required: true,
        },
        {
          name: 'subheadline',
          type: 'textarea',
        },
        {
          name: 'backgroundTheme',
          type: 'select',
          defaultValue: 'merlot-aurora',
          options: [
            { label: 'Merlot Aurora (Animated Shapes)', value: 'merlot-aurora' },
            { label: 'Emerald Waves (Animated Shapes)', value: 'emerald-waves' },
            { label: 'Warm Ivory Mesh (Animated Shapes)', value: 'warm-mesh' },
            { label: 'Geometric Rings (Dark Editorial)', value: 'geometric-rings' },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'heroMedia',
              type: 'upload',
              relationTo: 'media',
              admin: { width: '50%' },
            },
            {
              name: 'secondaryMedia',
              type: 'upload',
              relationTo: 'media',
              admin: {
                width: '50%',
                description: 'Optional overlapping accent photo for this slide.',
              },
            },
          ],
        },
        {
          name: 'ctas',
          type: 'array',
          label: 'Slide Action Buttons',
          maxRows: 2,
          admin: { initCollapsed: true },
          fields: [
            iconField({ name: 'icon', label: 'Button Icon', defaultCategory: 'charity' }),
            linkField({ appearances: true }),
          ],
        },
      ],
    },
    {
      name: 'eyebrow',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'slideshow',
        placeholder: "e.g. Let's Smile Together · Cameroon NGO",
      },
    },
    {
      name: 'headline',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'slideshow',
      },
    },
    {
      name: 'subheadline',
      type: 'textarea',
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'slideshow',
      },
    },
    {
      name: 'backgroundTheme',
      type: 'select',
      defaultValue: 'merlot-aurora',
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'slideshow',
      },
      options: [
        { label: 'Merlot Aurora (Animated Shapes)', value: 'merlot-aurora' },
        { label: 'Emerald Waves (Animated Shapes)', value: 'emerald-waves' },
        { label: 'Warm Ivory Mesh (Animated Shapes)', value: 'warm-mesh' },
        { label: 'Geometric Rings (Dark Editorial)', value: 'geometric-rings' },
      ],
    },
    {
      name: 'heroMedia',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'slideshow',
      },
    },
    {
      name: 'secondaryMedia',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'slideshow',
        description: 'Optional second photo for overlapping collage cards on Mission Hero.',
      },
    },
    {
      name: 'ctas',
      type: 'array',
      label: 'Action Buttons',
      maxRows: 2,
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'slideshow',
        initCollapsed: true,
      },
      fields: [
        iconField({ name: 'icon', label: 'Button Icon', defaultCategory: 'charity' }),
        linkField({ appearances: true }),
      ],
    },
    {
      name: 'highlightStats',
      type: 'array',
      label: 'Quick Hero Trust Strip (Optional)',
      maxRows: 4,
      admin: { initCollapsed: true },
      fields: [
        { name: 'value', type: 'text', required: true, admin: { placeholder: 'e.g. 2018' } },
        { name: 'label', type: 'text', required: true, admin: { placeholder: 'e.g. Founded in Buea' } },
      ],
    },
  ],
}

/** 2. Active Fundraising Campaigns Block (weekly/monthly/quarterly/yearly goals + direct CamerPay donate!) */
export const ActiveFundraisingBlock: Block = {
  slug: 'activeFundraising',
  labels: { singular: 'Active Fundraising Campaigns', plural: 'Active Fundraising Sections' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Active Fundraising Drives' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Support an Active Campaign Today' },
    {
      name: 'subheading',
      type: 'textarea',
      defaultValue:
        'Choose an ongoing weekly, monthly, quarterly, or yearly project below. Track the exact budget goal and give directly via Mobile Money, Card, or Bank Transfer.',
    },
    {
      name: 'populateBy',
      type: 'select',
      defaultValue: 'auto',
      options: [
        { label: 'Auto-load all Programs marked "Open for Active Fundraising"', value: 'auto' },
        { label: 'Hand-pick specific Fundraising Campaigns', value: 'selection' },
      ],
    },
    {
      name: 'selectedCampaigns',
      type: 'relationship',
      relationTo: 'programs',
      hasMany: true,
      admin: {
        condition: (_, siblingData) => siblingData?.populateBy === 'selection',
      },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 6,
      min: 1,
      max: 12,
      admin: { condition: (_, siblingData) => siblingData?.populateBy === 'auto' },
    },
  ],
}

/** 3. Animated Impact Counters Block */
export const ImpactStatsBlock: Block = {
  slug: 'impactStats',
  labels: { singular: 'Impact Metrics Strip', plural: 'Impact Metrics Strips' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Measured Impact' },
    { name: 'heading', type: 'text', defaultValue: 'Growing Hope Across Communities' },
    {
      name: 'theme',
      type: 'select',
      defaultValue: 'merlot',
      options: [
        { label: 'Deep Merlot with Animated Shapes', value: 'merlot' },
        { label: 'Warm Ivory Cards', value: 'ivory' },
        { label: 'Fresh Emerald Gradient', value: 'emerald' },
      ],
    },
    {
      name: 'stats',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        iconField({ name: 'icon', label: 'Metric Icon', defaultCategory: 'charity', defaultValue: 'trending-up' }),
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'number', required: true, admin: { width: '35%', placeholder: '95000' } },
            { name: 'prefix', type: 'text', admin: { width: '25%', placeholder: 'e.g. $' } },
            { name: 'suffix', type: 'text', admin: { width: '40%', placeholder: 'e.g. + or %' } },
          ],
        },
        { name: 'label', type: 'text', required: true, admin: { placeholder: 'e.g. Youths Targeted by 2035' } },
        { name: 'detail', type: 'text', admin: { placeholder: 'Optional 1-line context' } },
      ],
    },
  ],
}

/** 4. Programs & Causes Directory Grid */
export const ProgramsGridBlock: Block = {
  slug: 'programsGrid',
  labels: { singular: 'Programs Showcase Grid', plural: 'Programs Showcase Grids' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Our Pillars of Action' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Programs Transforming Lives' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'populateBy',
      type: 'select',
      defaultValue: 'auto',
      options: [
        { label: 'Auto-load Programs', value: 'auto' },
        { label: 'Hand-pick specific Programs', value: 'selection' },
      ],
    },
    {
      name: 'selectedPrograms',
      type: 'relationship',
      relationTo: 'programs',
      hasMany: true,
      admin: { condition: (_, siblingData) => siblingData?.populateBy === 'selection' },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 12,
      min: 2,
      max: 48,
      admin: { condition: (_, siblingData) => siblingData?.populateBy === 'auto' },
    },
    { name: 'showCategoryFilter', type: 'checkbox', defaultValue: true },
  ],
}

/** 5. Flexible Rich Content Block (1, 2, or 3 Columns + Optional Media) */
export const ContentBlock: Block = {
  slug: 'content',
  labels: { singular: 'Rich Content Section', plural: 'Rich Content Sections' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text' },
    {
      name: 'background',
      type: 'select',
      defaultValue: 'white',
      options: [
        { label: 'Crisp White', value: 'white' },
        { label: 'Warm Ivory', value: 'ivory' },
        { label: 'Soft Merlot Tint', value: 'merlot-tint' },
        { label: 'Soft Emerald Tint', value: 'emerald-tint' },
      ],
    },
    {
      name: 'columns',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 3,
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'size',
          type: 'select',
          defaultValue: 'full',
          options: [
            { label: 'Full Width', value: 'full' },
            { label: 'Half (1/2)', value: 'half' },
            { label: 'Two-Thirds (2/3)', value: 'twoThirds' },
            { label: 'One-Third (1/3)', value: 'oneThird' },
          ],
        },
        iconField({ name: 'icon', label: 'Optional Column Icon', defaultCategory: 'charity' }),
        { name: 'columnTitle', type: 'text' },
        { name: 'richText', type: 'richText', editor: richPostLexical },
        { name: 'media', type: 'upload', relationTo: 'media' },
        { name: 'enableLink', type: 'checkbox', defaultValue: false },
        linkField({
          appearances: true,
          condition: (_, siblingData) => Boolean(siblingData?.enableLink),
        }),
      ],
    },
  ],
}

/** 6. Focus Areas / Pillars Interactive Cards or Accordion (About Us: 5 Focus Areas, SDGs, etc.) */
export const FocusAreasBlock: Block = {
  slug: 'focusAreas',
  labels: { singular: 'Focus Areas / Pillars', plural: 'Focus Areas Sections' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Our Focus' },
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'displayStyle',
      type: 'select',
      defaultValue: 'cards',
      options: [
        { label: 'Animated Icon Cards Grid', value: 'cards' },
        { label: 'Interactive Accordion', value: 'accordion' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        iconField({ name: 'icon', label: 'Pillar Icon', defaultCategory: 'charity', defaultValue: 'sparkles' }),
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
  ],
}

/** 7. Standalone Zoom Lightbox Media Gallery Block (Manual Selection OR Full Public Archive w/ Category Filter) */
export const MediaGalleryBlock: Block = {
  slug: 'mediaGallery',
  labels: { singular: 'Photo & Video Gallery (Lightbox)', plural: 'Media Galleries' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Field Moments' },
    { name: 'heading', type: 'text' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'populateBy',
      type: 'select',
      defaultValue: 'manual',
      options: [
        { label: 'Hand-pick specific photos & videos', value: 'manual' },
        { label: 'Auto-load Public Gallery Archive (with interactive category tabs)', value: 'public-archive' },
      ],
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'mosaic',
      options: [
        { label: 'Adaptive Bento Mosaic', value: 'mosaic' },
        { label: '3-Column Uniform Grid', value: 'grid-3' },
        { label: 'Masonry', value: 'masonry' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      admin: {
        initCollapsed: true,
        condition: (_, siblingData) => siblingData?.populateBy !== 'public-archive',
      },
      fields: [
        { name: 'media', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
      ],
    },
  ],
}

/** 8. Live-Synced Donation Channels & CamerPay Block */
export const DonationChannelsBlock: Block = {
  slug: 'donationChannels',
  labels: { singular: 'Donation & CamerPay Checkout Block', plural: 'Donation Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Give With Confidence' },
    { name: 'heading', type: 'text', defaultValue: 'Make a Direct Impact Today' },
    { name: 'subheading', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'showCamerPayCheckout',
          type: 'checkbox',
          label: 'Show Online CamerPay Checkout',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'showImpactTiers',
          type: 'checkbox',
          label: 'Show Impact Giving Tiers',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'showManualChannels',
          type: 'checkbox',
          label: 'Show Direct Transfer / Manual Channels',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'showFaqs',
          type: 'checkbox',
          label: 'Show Donation FAQs from Donation Settings',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'impactTiersHeading',
      type: 'text',
      defaultValue: 'What Your Generosity Funds',
      admin: { condition: (_, siblingData) => siblingData?.showImpactTiers !== false },
    },
    {
      name: 'manualChannelsHeading',
      type: 'text',
      defaultValue: 'Direct Transfer & International Channels',
      admin: { condition: (_, siblingData) => siblingData?.showManualChannels !== false },
    },
    {
      name: 'faqsHeading',
      type: 'text',
      defaultValue: 'Donation Frequently Asked Questions',
      admin: { condition: (_, siblingData) => siblingData?.showFaqs !== false },
    },
  ],
}

/** 9. Latest News & Field Updates Block */
export const LatestNewsBlock: Block = {
  slug: 'latestNews',
  labels: { singular: 'Latest News & Stories', plural: 'Latest News Sections' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'From the Field' },
    { name: 'heading', type: 'text', defaultValue: 'Recent Impact Stories & Updates' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'enableFiltersAndPagination',
      type: 'checkbox',
      label: 'Enable Category Filter Pills & Pagination (for full /news archive page)',
      defaultValue: false,
    },
    { name: 'limit', type: 'number', defaultValue: 6, min: 3, max: 24 },
    {
      name: 'filterCategory',
      type: 'relationship',
      relationTo: 'categories',
      admin: { description: 'Optional: restrict to a single news category.' },
    },
  ],
}

/** 10. Team & Ambassadors Showcase Block */
export const TeamGridBlock: Block = {
  slug: 'teamGrid',
  labels: { singular: 'Team & Ambassadors Grid', plural: 'Team Grids' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'The People Behind the Mission' },
    { name: 'heading', type: 'text', defaultValue: 'Meet Our Dedicated Team' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'groupByRole',
      type: 'checkbox',
      label: 'Group into Role Sections (Leadership, Coordinators, Ambassadors, Volunteers)',
      defaultValue: false,
    },
    {
      name: 'filterGroup',
      type: 'select',
      defaultValue: 'all',
      admin: { condition: (_, siblingData) => !siblingData?.groupByRole },
      options: [
        { label: 'All Team Members', value: 'all' },
        { label: 'Founder & Executive Leadership', value: 'leadership' },
        { label: 'Coordinators & Staff', value: 'coordinators' },
        { label: 'Volunteers', value: 'volunteers' },
        { label: 'International Ambassadors & Partners', value: 'ambassadors' },
      ],
    },
    { name: 'limit', type: 'number', defaultValue: 12, min: 3, max: 100 },
  ],
}

/** 11. Partners Logo Marquee / Strip */
export const PartnersStripBlock: Block = {
  slug: 'partnersStrip',
  labels: { singular: 'Partners & Sponsors Strip', plural: 'Partners Strips' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Together We Go Further' },
    { name: 'heading', type: 'text', defaultValue: 'Our Partners & Collaborators' },
    { name: 'subheading', type: 'textarea' },
  ],
}

/** 12. Testimonials Carousel Block */
export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  labels: { singular: 'Testimonials Carousel', plural: 'Testimonials Carousels' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Voices of Hope' },
    { name: 'heading', type: 'text', defaultValue: 'What People Are Saying' },
    {
      name: 'includeTeamTestimonials',
      type: 'checkbox',
      label: 'Also include featured quotes from Team & Ambassadors',
      defaultValue: true,
    },
  ],
}

/** 13. Reports & Newsletters Archive Block */
export const ReportsArchiveBlock: Block = {
  slug: 'reportsArchive',
  labels: { singular: 'Reports & Newsletters Archive', plural: 'Reports Archives' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Transparency & Publications' },
    { name: 'heading', type: 'text', defaultValue: 'Newsletters, Progress Reports & Proposals' },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'showFilterBar',
      type: 'checkbox',
      label: 'Show Interactive Document Type Filter Tabs',
      defaultValue: true,
    },
    {
      name: 'filterType',
      type: 'select',
      defaultValue: 'all',
      options: [
        { label: 'All Documents', value: 'all' },
        { label: 'Newsletters Only', value: 'newsletter' },
        { label: 'Progress & Annual Reports', value: 'progress-report' },
        { label: 'Project Proposals', value: 'project-proposal' },
      ],
    },
  ],
}

/** 14. FAQ Accordion Block */
export const FAQAccordionBlock: Block = {
  slug: 'faqAccordion',
  labels: { singular: 'FAQ Accordion', plural: 'FAQ Accordions' },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Questions Answered' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Frequently Asked Questions' },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
  ],
}

/** 15. Call To Action Banner Block (Animated Shape Backdrop) */
export const CallToActionBlock: Block = {
  slug: 'callToAction',
  labels: { singular: 'Call To Action Banner', plural: 'Call To Action Banners' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    {
      name: 'theme',
      type: 'select',
      defaultValue: 'merlot-aurora',
      options: [
        { label: 'Merlot Aurora (Animated Shapes)', value: 'merlot-aurora' },
        { label: 'Emerald Waves (Animated Shapes)', value: 'emerald-waves' },
        { label: 'Dark Editorial Geometric', value: 'geometric-rings' },
      ],
    },
    {
      name: 'buttons',
      type: 'array',
      maxRows: 2,
      admin: { initCollapsed: true },
      fields: [
        iconField({ name: 'icon', label: 'Button Icon', defaultCategory: 'charity' }),
        linkField({ appearances: true }),
      ],
    },
  ],
}

/** 16. CMS Form Embed Block */
export const FormBlock: Block = {
  slug: 'formBlock',
  labels: { singular: 'Embedded Form (Dual Email)', plural: 'Embedded Forms' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text' },
    { name: 'intro', type: 'textarea' },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      admin: {
        description:
          'Pick any form created in Engagement & Giving → Forms. Submissions send dual branded emails automatically.',
      },
    },
  ],
}

/** 17. Interactive Volunteer Application Wizard + Highlights Block */
export const VolunteerSectionBlock: Block = {
  slug: 'volunteerSection',
  labels: { singular: 'Volunteer Application Section', plural: 'Volunteer Application Sections' },
  fields: [
    {
      name: 'highlights',
      type: 'array',
      label: 'Sidebar Volunteer Highlights',
      maxRows: 6,
      admin: {
        initCollapsed: true,
        description: 'Cards shown beside the 3-step Volunteer Application Wizard.',
      },
      fields: [
        iconField({ name: 'icon', label: 'Card Icon', defaultCategory: 'charity', defaultValue: 'globe' }),
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
  ],
}

/** 18. Contact Office Details + Dual-Email Form Section */
export const ContactSectionBlock: Block = {
  slug: 'contactSection',
  labels: { singular: 'Contact Office & Form Section', plural: 'Contact Sections' },
  fields: [
    {
      name: 'officeHeading',
      type: 'text',
      defaultValue: 'Buea Headquarters',
      admin: {
        description: 'Contact address, phone numbers, email, WhatsApp & map link are pulled automatically from Site Settings.',
      },
    },
    {
      name: 'officeIntro',
      type: 'textarea',
      admin: { placeholder: 'Optional short welcome note inside the office details card.' },
    },
    {
      name: 'whatsappLabel',
      type: 'text',
      defaultValue: 'WhatsApp Us',
    },
    {
      name: 'mapsLabel',
      type: 'text',
      defaultValue: 'Open in Maps',
    },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      admin: {
        description: 'Optional: pick a specific Form. If left blank, the default "Contact Form" is loaded automatically.',
      },
    },
  ],
}

export const ALL_PAGE_BLOCKS: Block[] = [
  HeroBlock,
  ActiveFundraisingBlock,
  ImpactStatsBlock,
  ProgramsGridBlock,
  ContentBlock,
  FocusAreasBlock,
  MediaGalleryBlock,
  DonationChannelsBlock,
  LatestNewsBlock,
  TeamGridBlock,
  PartnersStripBlock,
  TestimonialsBlock,
  ReportsArchiveBlock,
  FAQAccordionBlock,
  CallToActionBlock,
  FormBlock,
  VolunteerSectionBlock,
  ContactSectionBlock,
]
