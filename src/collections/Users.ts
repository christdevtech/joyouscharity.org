import type { CollectionConfig } from 'payload'
import { adminFieldOnly, adminOnly, canAccessAdmin, selfOrAdmin } from '@/access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'roles', 'updatedAt'],
    group: 'Administration',
    description: 'CMS administrators, editors, and authors who manage joyouscharity.org.',
  },
  access: {
    admin: canAccessAdmin,
    read: selfOrAdmin,
    create: adminOnly,
    update: selfOrAdmin,
    delete: adminOnly,
  },
  auth: {
    tokenExpiration: 7200, // 2 hours
    maxLoginAttempts: 5,
    lockTime: 600_000, // 10 minutes
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data
        // Guarantee the very first registered user receives full Admin privileges
        const existing = await req.payload.count({
          collection: 'users',
          req,
        })
        if (existing.totalDocs === 0) {
          data.roles = ['admin']
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        description: 'Full display name shown on authored posts and in the admin panel.',
      },
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      saveToJWT: true,
      options: [
        { label: 'Admin (Full Access)', value: 'admin' },
        { label: 'Editor (Manage All Content & Forms)', value: 'editor' },
        { label: 'Author (Write & Edit News Posts)', value: 'author' },
      ],
      access: {
        create: adminFieldOnly,
        update: adminFieldOnly,
      },
      admin: {
        description:
          'Only Admins can change user roles. Roles are stored in the JWT for fast access checks.',
      },
    },
  ],
  timestamps: true,
}
