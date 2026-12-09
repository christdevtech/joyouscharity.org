import type { Field } from 'payload'
import { ICON_NAMES, type IconCategory, type IconName } from '@/lib/icons/registry'

export interface IconFieldOptions {
  name?: string
  label?: string
  required?: boolean
  defaultValue?: IconName
  /** Pre-select a category tab in the visual picker ('all' | 'charity' | 'web' | 'social') */
  defaultCategory?: 'all' | IconCategory
  description?: string
}

/**
 * Reusable Payload CMS Icon Picker field factory.
 * Renders a visual, searchable grid of Charity, Disability Inclusion, General Web,
 * and Social Media SVG icons right inside the Payload Admin Panel.
 */
export const iconField = ({
  name = 'icon',
  label = 'Icon',
  required = false,
  defaultValue,
  defaultCategory = 'all',
  description = 'Pick an icon visually from the Charity, General Web, or Social Media sets.',
}: IconFieldOptions = {}): Field => ({
  name,
  label,
  type: 'text',
  required,
  ...(defaultValue ? { defaultValue } : {}),
  validate: (val: string | null | undefined) => {
    if (!val) return required ? 'Please pick an icon.' : true
    if (!ICON_NAMES.includes(val as IconName)) {
      return `Invalid icon "${val}". Please pick an icon from the picker.`
    }
    return true
  },
  admin: {
    description,
    components: {
      Field: '@/components/Admin/IconPickerField#IconPickerField',
    },
    custom: {
      defaultCategory,
    },
  },
})
