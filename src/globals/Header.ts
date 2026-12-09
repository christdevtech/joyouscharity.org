import type { GlobalConfig } from 'payload'
import { adminOrEditor, anyone } from '@/access'
import { iconField } from '@/fields/icon'
import { linkField } from '@/fields/link'
import { createRevalidateGlobalHook } from '@/hooks/revalidateGlobal'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header Navigation',
  admin: {
    group: 'Site Configuration',
    description:
      'Control top-level navigation links, rich dropdown menus, the search button, and the primary Donate button.',
  },
  access: {
    read: anyone,
    update: adminOrEditor,
  },
  hooks: {
    afterChange: [createRevalidateGlobalHook('global_header')],
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      label: 'Navigation Links',
      maxRows: 7,
      admin: {
        initCollapsed: true,
        description:
          'Keep top-level navigation focused (5–6 items max) so visitors can find anything within 2 clicks.',
      },
      fields: [
        linkField({ appearances: false }),
        {
          name: 'subLinks',
          type: 'array',
          label: 'Dropdown Sub-Links (Optional)',
          maxRows: 8,
          admin: {
            initCollapsed: true,
            description: 'Add child items to turn this nav item into an animated dropdown menu.',
          },
          fields: [
            iconField({
              name: 'icon',
              label: 'Menu Icon',
              defaultCategory: 'charity',
              description: 'Optional icon displayed beside this dropdown menu item.',
            }),
            linkField({ appearances: false, withDescription: true }),
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'showSearch',
          type: 'checkbox',
          label: 'Show Site Search (Ctrl+K)',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'showDonateCta',
          type: 'checkbox',
          label: 'Show Highlighted Donate Button',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.showDonateCta),
      },
      fields: [
        {
          name: 'donateLabel',
          type: 'text',
          defaultValue: 'Donate Now',
          admin: { width: '50%' },
        },
        {
          name: 'donateUrl',
          type: 'text',
          defaultValue: '/donate',
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
