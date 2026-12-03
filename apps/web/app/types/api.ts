import type { UserRole } from '~/utils/roles'
import type { CanvasBlock, CvTemplate } from '~/utils/templates'

export type ApiUser = {
  clerkUserId: string
  email: string | null
  username: string | null
  fullName: string | null
  avatarUrl: string | null
  role: UserRole
}

export type ApiTemplate = CvTemplate

export type StudioTemplate = CvTemplate & {
  canvas: CanvasBlock[]
}

export type AdminUser = {
  clerkUserId: string
  email: string | null
  username: string | null
  fullName: string | null
  avatarUrl: string | null
  role: UserRole
  createdAt: string
  updatedAt: string
}

export type ApiProfile = {
  userId: string
  fullName: string
  headline: string
  summary: string
  email: string
  phone: string
  location: string
  website: string
  linkedin: string
  github: string
  photoUrl: string
}

export type ApiExperience = {
  id: string
  role: string
  company: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  description: string
  sortOrder: number
}

export type ApiEducation = {
  id: string
  school: string
  degree: string
  field: string
  startDate: string
  endDate: string
  description: string
  sortOrder: number
}

export type ApiSkill = {
  id: string
  name: string
  level: string
  sortOrder: number
}

export type ApiProject = {
  id: string
  name: string
  role: string
  link: string
  description: string
  sortOrder: number
}

export type ApiResume = {
  id: string
  title: string
  templateId: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export type ApiState = {
  user: ApiUser | null
  profile: ApiProfile | null
  experiences: ApiExperience[]
  education: ApiEducation[]
  skills: ApiSkill[]
  projects: ApiProject[]
  resumes: ApiResume[]
}

export type BiodataPayload = {
  profile: Partial<ApiProfile>
  experiences: ApiExperience[]
  education: ApiEducation[]
  skills: ApiSkill[]
  projects: ApiProject[]
}
