import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import type { UserRole } from '../roles'

const timestamps = {
  createdAt: text('created_at').notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text('updated_at').notNull().default(sql`(CURRENT_TIMESTAMP)`)
}

export const users = sqliteTable('users', {
  clerkUserId: text('clerk_user_id').primaryKey(),
  email: text('email'),
  username: text('username'),
  fullName: text('full_name'),
  avatarUrl: text('avatar_url'),
  role: text('role', { enum: ['guest', 'creator', 'admin'] }).notNull().default('guest').$type<UserRole>(),
  ...timestamps
})

export const profiles = sqliteTable('profiles', {
  userId: text('user_id').primaryKey().references(() => users.clerkUserId, { onDelete: 'cascade' }),
  fullName: text('full_name').notNull().default(''),
  headline: text('headline').notNull().default(''),
  summary: text('summary').notNull().default(''),
  email: text('email').notNull().default(''),
  phone: text('phone').notNull().default(''),
  location: text('location').notNull().default(''),
  website: text('website').notNull().default(''),
  linkedin: text('linkedin').notNull().default(''),
  github: text('github').notNull().default(''),
  photoUrl: text('photo_url').notNull().default(''),
  updatedAt: text('updated_at').notNull().default(sql`(CURRENT_TIMESTAMP)`)
})

export const experiences = sqliteTable('experiences', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.clerkUserId, { onDelete: 'cascade' }),
  role: text('role').notNull().default(''),
  company: text('company').notNull().default(''),
  location: text('location').notNull().default(''),
  startDate: text('start_date').notNull().default(''),
  endDate: text('end_date').notNull().default(''),
  current: integer('current', { mode: 'boolean' }).notNull().default(false),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0)
})

export const educations = sqliteTable('educations', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.clerkUserId, { onDelete: 'cascade' }),
  school: text('school').notNull().default(''),
  degree: text('degree').notNull().default(''),
  field: text('field').notNull().default(''),
  startDate: text('start_date').notNull().default(''),
  endDate: text('end_date').notNull().default(''),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0)
})

export const skills = sqliteTable('skills', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.clerkUserId, { onDelete: 'cascade' }),
  name: text('name').notNull().default(''),
  level: text('level').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0)
})

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.clerkUserId, { onDelete: 'cascade' }),
  name: text('name').notNull().default(''),
  role: text('role').notNull().default(''),
  link: text('link').notNull().default(''),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0)
})

export const resumes = sqliteTable('resumes', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.clerkUserId, { onDelete: 'cascade' }),
  title: text('title').notNull().default('My CV'),
  templateId: text('template_id').notNull().default('sky-ats'),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  ...timestamps
})

export const customTemplates = sqliteTable('custom_templates', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull().references(() => users.clerkUserId, { onDelete: 'cascade' }),
  name: text('name').notNull().default('Untitled template'),
  description: text('description').notNull().default(''),
  category: text('category', { enum: ['ats', 'design'] }).notNull().default('design').$type<'ats' | 'design'>(),
  baseLayout: text('base_layout', { enum: ['classic', 'sidebar', 'header', 'compact'] })
    .notNull()
    .default('classic')
    .$type<'classic' | 'sidebar' | 'header' | 'compact'>(),
  accent: text('accent').notNull().default('#173D32'),
  soft: text('soft').notNull().default('#E7EFEA'),
  canvas: text('canvas').notNull().default('[]'),
  isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(true),
  ...timestamps
})

export type User = typeof users.$inferSelect
export type Profile = typeof profiles.$inferSelect
export type Experience = typeof experiences.$inferSelect
export type Education = typeof educations.$inferSelect
export type Skill = typeof skills.$inferSelect
export type Project = typeof projects.$inferSelect
export type Resume = typeof resumes.$inferSelect
export type CustomTemplate = typeof customTemplates.$inferSelect
