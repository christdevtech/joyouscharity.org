import type { Condition, Field } from 'payload'

export interface LinkFieldOptions {
  /** Override field name (default: 'link') */
  name?: string
  /** Include visual button style selector */
  appearances?: boolean
  /** Include optional short description (useful for dropdown mega-menus) */
  withDescription?: boolean
  /** Optional admin description */
  description?: string
  /** Optional admin visibility condition */
  condition?: Condition
}

/**
 * Reusable single-source-of-truth Link field factory used across Header, Footer,
 * Heroes, and Page Builder Blocks.
 */
export const linkField = ({
  name = 'link',
  appearances = false,
  withDescription = false,
  description,
  condition,
}: LinkFieldOptions = {}): Field => {
  const fields: Field[] = [
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
            placeholder: 'e.g. Donate Now',
          },
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
            placeholder: 'e.g. /donate or https://...',
            description: 'Use relative paths (/about, /programs) for internal pages.',
          },
        },
      ],
    },
    {
      name: 'newTab',
      type: 'checkbox',
      label: 'Open in new tab',
      defaultValue: false,
    },
  ]

  if (withDescription) {
    fields.push({
      name: 'description',
      type: 'text',
      admin: {
        placeholder: 'Short 1-line helper shown in dropdown menus (optional)',
      },
    })
  }

  if (appearances) {
    fields.push({
      name: 'appearance',
      type: 'select',
      defaultValue: 'primary',
      options: [
        { label: 'Primary (Merlot)', value: 'primary' },
        { label: 'Secondary (Green)', value: 'secondary' },
        { label: 'Outline', value: 'outline' },
        { label: 'Ghost / Text Link', value: 'ghost' },
      ],
    })
  }

  return {
    name,
    type: 'group',
    admin: {
      hideGutter: true,
      ...(description ? { description } : {}),
      ...(condition ? { condition } : {}),
    },
    fields,
  }
}
