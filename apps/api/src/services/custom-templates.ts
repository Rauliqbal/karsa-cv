import { desc, eq } from 'drizzle-orm'
import { db } from '../db/client'
import { customTemplates, resumes, type CustomTemplate } from '../db/schema'
import {
  asHex,
  isTemplateLayout,
  normaliseCanvas,
  type CanvasBlock,
  type CvTemplate,
  type CvTemplateLayout
} from '../templates'

export { canvasBlockTypes, normaliseCanvas } from '../templates'
export type { CanvasBlock, CanvasBlockType } from '../templates'

export type CustomTemplateInput = {
  name?: unknown
  description?: unknown
  category?: unknown
  baseLayout?: unknown
  accent?: unknown
  soft?: unknown
  canvas?: unknown
  isPublished?: unknown
}

const asString = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value : value == null ? fallback : String(value)

function parseCanvas(value: string): CanvasBlock[] {
  try {
    return normaliseCanvas(JSON.parse(value))
  } catch {
    return []
  }
}

function normaliseInput(input: CustomTemplateInput, existing?: CustomTemplate) {
  const category = input.category === 'ats' ? 'ats' : input.category === 'design' ? 'design' : existing?.category ?? 'design'
  const baseLayout: CvTemplateLayout = isTemplateLayout(input.baseLayout)
    ? input.baseLayout
    : existing?.baseLayout ?? 'classic'

  return {
    name: (asString(input.name, existing?.name ?? 'Untitled template').trim() || 'Untitled template').slice(0, 80),
    description: asString(input.description, existing?.description ?? '').slice(0, 280),
    category,
    baseLayout,
    accent: asHex(input.accent, existing?.accent ?? '#173D32'),
    soft: asHex(input.soft, existing?.soft ?? '#E7EFEA'),
    canvas: JSON.stringify(normaliseCanvas(input.canvas ?? (existing ? parseCanvas(existing.canvas) : []))),
    isPublished: input.isPublished === undefined
      ? existing?.isPublished ?? true
      : Boolean(input.isPublished)
  }
}

const layoutHighlights: Record<CvTemplateLayout, string[]> = {
  classic: ['Canvas custom', 'Satu kolom', 'ATS friendly'],
  compact: ['Canvas custom', 'Padat', 'ATS friendly'],
  sidebar: ['Canvas custom', 'Dua kolom', 'Aksen rail'],
  header: ['Canvas custom', 'Header berwarna', 'Kreatif']
}

export function toCvTemplate(row: CustomTemplate): CvTemplate {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    accent: row.accent,
    soft: row.soft,
    layout: row.baseLayout,
    highlights: layoutHighlights[row.baseLayout],
    canvas: parseCanvas(row.canvas),
    custom: true,
    ownerId: row.ownerId,
    isPublished: Boolean(row.isPublished),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  }
}

export function toStudioTemplate(row: CustomTemplate) {
  return {
    ...toCvTemplate(row),
    canvas: parseCanvas(row.canvas)
  }
}

export async function listPublishedTemplates(): Promise<CvTemplate[]> {
  const rows = await db
    .select()
    .from(customTemplates)
    .where(eq(customTemplates.isPublished, true))
    .orderBy(desc(customTemplates.updatedAt))

  return rows.map(toCvTemplate)
}

export async function listStudioTemplates(ownerId: string, includeAll = false): Promise<CvTemplate[]> {
  const query = db.select().from(customTemplates)
  const rows = includeAll
    ? await query.orderBy(desc(customTemplates.updatedAt))
    : await query.where(eq(customTemplates.ownerId, ownerId)).orderBy(desc(customTemplates.updatedAt))

  return rows.map(toStudioTemplate)
}

export async function findCustomTemplate(id: string): Promise<CustomTemplate | null> {
  const [row] = await db.select().from(customTemplates).where(eq(customTemplates.id, id)).limit(1)
  return row ?? null
}

export async function createCustomTemplate(ownerId: string, input: CustomTemplateInput) {
  const now = new Date().toISOString()
  const [created] = await db.insert(customTemplates).values({
    id: crypto.randomUUID(),
    ownerId,
    ...normaliseInput(input),
    createdAt: now,
    updatedAt: now
  }).returning()

  return toStudioTemplate(created!)
}

export async function updateCustomTemplate(id: string, input: CustomTemplateInput) {
  const existing = await findCustomTemplate(id)
  if (!existing) return null

  const [updated] = await db.update(customTemplates).set({
    ...normaliseInput(input, existing),
    updatedAt: new Date().toISOString()
  }).where(eq(customTemplates.id, id)).returning()

  return updated ? toStudioTemplate(updated) : null
}

export async function deleteCustomTemplate(id: string) {
  // Keep resumes usable after their template is removed.
  await db.update(resumes).set({
    templateId: 'sky-ats',
    updatedAt: new Date().toISOString()
  }).where(eq(resumes.templateId, id))

  await db.delete(customTemplates).where(eq(customTemplates.id, id))
}
