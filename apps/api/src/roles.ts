export const userRoles = ['guest', 'creator', 'admin'] as const

export type UserRole = (typeof userRoles)[number]

export const roleRank: Record<UserRole, number> = {
  guest: 1,
  creator: 2,
  admin: 3
}

export const roleLabels: Record<UserRole, string> = {
  guest: 'Guest',
  creator: 'Creator',
  admin: 'Admin'
}

export const roleDescriptions: Record<UserRole, string> = {
  guest: 'Membuat CV dari template yang tersedia.',
  creator: 'Membuat CV dan merancang template baru di studio.',
  admin: 'Mengelola pengguna, role, dan seluruh template.'
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (userRoles as readonly string[]).includes(value)
}

export function hasAtLeastRole(role: UserRole | null | undefined, minimum: UserRole): boolean {
  return roleRank[role ?? 'guest'] >= roleRank[minimum]
}

function parseList(value: string | undefined): Set<string> {
  return new Set(
    (value ?? '')
      .split(',')
      .map(item => item.trim().toLowerCase())
      .filter(Boolean)
  )
}

/**
 * Bootstrap admins from environment variables so the first administrator can
 * be created without touching the database. Accepts Clerk user ids and emails.
 */
export function isConfiguredAdmin(userId: string, email?: string | null): boolean {
  if (parseList(process.env.ADMIN_USER_IDS).has(userId.toLowerCase())) return true
  return Boolean(email && parseList(process.env.ADMIN_EMAILS).has(email.toLowerCase()))
}
