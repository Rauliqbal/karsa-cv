export const userRoles = ['guest', 'creator', 'admin'] as const

export type UserRole = (typeof userRoles)[number]

export const roleRank: Record<UserRole, number> = {
  guest: 1,
  creator: 2,
  admin: 3
}

export type RoleOption = {
  value: UserRole
  label: string
  description: string
  icon: string
}

export const roleOptions: RoleOption[] = [
  {
    value: 'guest',
    label: 'Guest',
    description: 'Membuat CV dari template yang tersedia.',
    icon: 'i-lucide-user-round'
  },
  {
    value: 'creator',
    label: 'Creator',
    description: 'Membuat CV dan merancang template baru di studio.',
    icon: 'i-lucide-layers'
  },
  {
    value: 'admin',
    label: 'Admin',
    description: 'Mengelola pengguna, role, dan seluruh template.',
    icon: 'i-lucide-shield-check'
  }
]

export function roleOption(role: UserRole | null | undefined): RoleOption {
  return roleOptions.find(item => item.value === role) ?? roleOptions[0]!
}

export function roleLabel(role: UserRole | null | undefined): string {
  return roleOption(role).label
}

export function hasAtLeastRole(role: UserRole | null | undefined, minimum: UserRole): boolean {
  return roleRank[role ?? 'guest'] >= roleRank[minimum]
}

export function canUseTemplateStudio(role: UserRole | null | undefined): boolean {
  return hasAtLeastRole(role, 'creator')
}

export function isAdminRole(role: UserRole | null | undefined): boolean {
  return role === 'admin'
}
