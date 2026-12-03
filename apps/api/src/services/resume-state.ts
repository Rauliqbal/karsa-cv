import { and, eq } from 'drizzle-orm'
import { db } from '../db/client'
import {
  educations,
  experiences,
  profiles,
  projects,
  resumes,
  skills,
  users,
  type Education,
  type Experience,
  type Profile,
  type Project,
  type Resume,
  type Skill,
  type User
} from '../db/schema'
import { getClerkUser, type AuthIdentity } from '../auth'
import { isConfiguredAdmin } from '../roles'

type StringMap = Record<string, unknown>

const asString = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value : value == null ? fallback : String(value)

const withId = (value: unknown) => asString(value) || crypto.randomUUID()

export type ExperienceInput = Partial<Experience> & { id?: string }
export type EducationInput = Partial<Education> & { id?: string }
export type SkillInput = Partial<Skill> & { id?: string }
export type ProjectInput = Partial<Project> & { id?: string }
export type ProfileInput = Partial<Profile>

export type BiodataPayload = {
  profile?: ProfileInput
  experiences?: ExperienceInput[]
  education?: EducationInput[]
  skills?: SkillInput[]
  projects?: ProjectInput[]
}

export type ResumeState = {
  user: User | null
  profile: Profile | null
  experiences: Experience[]
  education: Education[]
  skills: Skill[]
  projects: Project[]
  resumes: Resume[]
}

export async function ensureUser(identity: AuthIdentity): Promise<User> {
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.clerkUserId, identity.userId))
    .limit(1)

  if (existing) {
    if (existing.role !== 'admin' && isConfiguredAdmin(existing.clerkUserId, existing.email)) {
      const [promoted] = await db.update(users).set({
        role: 'admin',
        updatedAt: new Date().toISOString()
      }).where(eq(users.clerkUserId, identity.userId)).returning()

      if (promoted) return promoted
    }
    return existing
  }

  let email = `${identity.userId}@demo.local`
  let username: string | null = null
  let fullName = identity.source === 'dev' ? 'Demo User' : ''
  let avatarUrl: string | null = null

  if (identity.source === 'clerk') {
    const clerkUser = await getClerkUser(identity.userId)
    if (clerkUser) {
      email = clerkUser.emailAddresses.find(item => item.id === clerkUser.primaryEmailAddressId)?.emailAddress
        ?? clerkUser.emailAddresses[0]?.emailAddress
        ?? email
      username = clerkUser.username ?? null
      fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ')
      avatarUrl = clerkUser.imageUrl ?? null
    }
  }

  const now = new Date().toISOString()
  const role = isConfiguredAdmin(identity.userId, email) ? 'admin' : 'guest'
  const [created] = await db
    .insert(users)
    .values({
      clerkUserId: identity.userId,
      email,
      username,
      fullName,
      avatarUrl,
      role,
      createdAt: now,
      updatedAt: now
    })
    .onConflictDoNothing()
    .returning()

  if (created) {
    await db.insert(profiles).values({
      userId: identity.userId,
      fullName: fullName || '',
      email: email ?? '',
      updatedAt: now
    }).onConflictDoNothing()
    await db.insert(resumes).values({
      id: crypto.randomUUID(),
      userId: identity.userId,
      title: 'My first CV',
      templateId: 'sky-ats',
      isDefault: true,
      createdAt: now,
      updatedAt: now
    }).onConflictDoNothing()
  }

  const [user] = await db.select().from(users).where(eq(users.clerkUserId, identity.userId)).limit(1)
  return user!
}

export async function getState(userId: string): Promise<ResumeState> {
  const [user] = await db.select().from(users).where(eq(users.clerkUserId, userId)).limit(1)
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1)
  const [experiencesRows, educationRows, skillsRows, projectsRows, resumesRows] = await Promise.all([
    db.select().from(experiences).where(eq(experiences.userId, userId)),
    db.select().from(educations).where(eq(educations.userId, userId)),
    db.select().from(skills).where(eq(skills.userId, userId)),
    db.select().from(projects).where(eq(projects.userId, userId)),
    db.select().from(resumes).where(eq(resumes.userId, userId))
  ])

  return {
    user: user ?? null,
    profile: profile ?? null,
    experiences: experiencesRows.sort((a, b) => a.sortOrder - b.sortOrder),
    education: educationRows.sort((a, b) => a.sortOrder - b.sortOrder),
    skills: skillsRows.sort((a, b) => a.sortOrder - b.sortOrder),
    projects: projectsRows.sort((a, b) => a.sortOrder - b.sortOrder),
    resumes: resumesRows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }
}

function normaliseProfile(userId: string, input: ProfileInput = {}) {
  const keys = [
    'fullName', 'headline', 'summary', 'email', 'phone',
    'location', 'website', 'linkedin', 'github', 'photoUrl'
  ] as const

  const values: StringMap = { userId }
  for (const key of keys) values[key] = asString(input[key])
  values.updatedAt = new Date().toISOString()
  return values as typeof profiles.$inferInsert
}

export async function saveBiodata(userId: string, payload: BiodataPayload) {
  const now = new Date().toISOString()

  db.transaction((tx) => {
    tx.insert(profiles)
      .values(normaliseProfile(userId, payload.profile))
      .onConflictDoUpdate({
        target: profiles.userId,
        set: normaliseProfile(userId, payload.profile)
      })
      .run()

    tx.delete(experiences).where(eq(experiences.userId, userId)).run()
    tx.delete(educations).where(eq(educations.userId, userId)).run()
    tx.delete(skills).where(eq(skills.userId, userId)).run()
    tx.delete(projects).where(eq(projects.userId, userId)).run()

    const experienceRows = (payload.experiences ?? []).map((item, index) => ({
      id: withId(item.id),
      userId,
      role: asString(item.role),
      company: asString(item.company),
      location: asString(item.location),
      startDate: asString(item.startDate),
      endDate: asString(item.endDate),
      current: Boolean(item.current),
      description: asString(item.description),
      sortOrder: index
    }))
    const educationRows = (payload.education ?? []).map((item, index) => ({
      id: withId(item.id),
      userId,
      school: asString(item.school),
      degree: asString(item.degree),
      field: asString(item.field),
      startDate: asString(item.startDate),
      endDate: asString(item.endDate),
      description: asString(item.description),
      sortOrder: index
    }))
    const skillRows = (payload.skills ?? []).map((item, index) => ({
      id: withId(item.id),
      userId,
      name: asString(item.name),
      level: asString(item.level),
      sortOrder: index
    }))
    const projectRows = (payload.projects ?? []).map((item, index) => ({
      id: withId(item.id),
      userId,
      name: asString(item.name),
      role: asString(item.role),
      link: asString(item.link),
      description: asString(item.description),
      sortOrder: index
    }))

    if (experienceRows.length) tx.insert(experiences).values(experienceRows).run()
    if (educationRows.length) tx.insert(educations).values(educationRows).run()
    if (skillRows.length) tx.insert(skills).values(skillRows).run()
    if (projectRows.length) tx.insert(projects).values(projectRows).run()

    tx.update(users).set({ fullName: asString(payload.profile?.fullName), updatedAt: now })
      .where(eq(users.clerkUserId, userId)).run()
  })

  return getState(userId)
}

export async function saveUserProfile(userId: string, input: { fullName?: string, avatarUrl?: string }) {
  const now = new Date().toISOString()
  await db.update(users).set({
    fullName: asString(input.fullName),
    avatarUrl: asString(input.avatarUrl),
    updatedAt: now
  }).where(eq(users.clerkUserId, userId))

  if (input.fullName) {
    await db.update(profiles).set({ fullName: input.fullName, updatedAt: now })
      .where(eq(profiles.userId, userId))
  }

  return getState(userId)
}

export async function createResume(userId: string, input: { title?: string, templateId?: string }) {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  await db.insert(resumes).values({
    id,
    userId,
    title: asString(input.title, 'Untitled CV') || 'Untitled CV',
    templateId: asString(input.templateId, 'sky-ats') || 'sky-ats',
    isDefault: false,
    createdAt: now,
    updatedAt: now
  })
  return getState(userId)
}

export async function updateResume(userId: string, id: string, input: { title?: string, templateId?: string }) {
  await db.update(resumes).set({
    ...(input.title !== undefined ? { title: asString(input.title) } : {}),
    ...(input.templateId !== undefined ? { templateId: asString(input.templateId) } : {}),
    updatedAt: new Date().toISOString()
  }).where(and(eq(resumes.id, id), eq(resumes.userId, userId)))
  return getState(userId)
}

export async function deleteResume(userId: string, id: string) {
  await db.delete(resumes).where(and(eq(resumes.id, id), eq(resumes.userId, userId)))
  return getState(userId)
}
