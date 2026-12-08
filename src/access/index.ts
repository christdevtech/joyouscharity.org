import type { Access, FieldAccess } from 'payload'

type UserWithRoles = {
  id: number | string
  roles?: ('admin' | 'editor' | 'author')[] | null
}

const hasRole = (user: unknown, allowed: ('admin' | 'editor' | 'author')[]): boolean => {
  const u = user as UserWithRoles | null | undefined
  if (!u || !Array.isArray(u.roles)) return false
  return u.roles.some((r) => allowed.includes(r))
}

/** Public read access */
export const anyone: Access = () => true

/** Any authenticated CMS user */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Only users with the 'admin' role */
export const adminOnly: Access = ({ req: { user } }) => hasRole(user, ['admin'])

/** Users with 'admin' or 'editor' role */
export const adminOrEditor: Access = ({ req: { user } }) => hasRole(user, ['admin', 'editor'])

/** Users with 'admin', 'editor', or 'author' role (can enter Admin Panel) */
export const canAccessAdmin = ({ req: { user } }: { req: { user?: unknown } }): boolean =>
  hasRole(user, ['admin', 'editor', 'author'])

/** Authenticated users see drafts & published; public visitors see published only */
export const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (user) return true
  return {
    _status: {
      equals: 'published',
    },
  }
}

/** Admins can access any user; non-admins can only read/update their own profile */
export const selfOrAdmin: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, ['admin'])) return true
  return {
    id: {
      equals: user.id,
    },
  }
}

/** Field-level access (boolean only per Payload guidelines): admins only */
export const adminFieldOnly: FieldAccess = ({ req: { user } }) => hasRole(user, ['admin'])
