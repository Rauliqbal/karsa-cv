import { asc, eq } from 'drizzle-orm'
import { db } from '../db/client'
import { users } from '../db/schema'
import type { UserRole } from '../roles'

export type AdminUserSummary = {
  clerkUserId: string
  email: string | null
  username: string | null
  fullName: string | null
  avatarUrl: string | null
  role: UserRole
  createdAt: string
  updatedAt: string
}

export async function listUsers(): Promise<AdminUserSummary[]> {
  const rows = await db
    .select({
      clerkUserId: users.clerkUserId,
      email: users.email,
      username: users.username,
      fullName: users.fullName,
      avatarUrl: users.avatarUrl,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    })
    .from(users)
    .orderBy(asc(users.createdAt))

  return rows
}

export async function setUserRole(userId: string, role: UserRole): Promise<AdminUserSummary[]> {
  await db.update(users).set({
    role,
    updatedAt: new Date().toISOString()
  }).where(eq(users.clerkUserId, userId))

  return listUsers()
}
