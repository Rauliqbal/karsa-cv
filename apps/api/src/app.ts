import cors from '@elysiajs/cors'
import { Elysia, t } from 'elysia'
import { resolveIdentity } from './auth'
import { ensureSchema } from './db/client'
import { buildCvModel } from './export/cv-model'
import { renderDocx } from './export/docx'
import { renderPdf } from './export/pdf'
import { renderPng } from './export/png'
import {
  createResume,
  deleteResume,
  ensureUser,
  getState,
  saveBiodata,
  saveUserProfile,
  updateResume,
  type BiodataPayload
} from './services/resume-state'
import {
  createCustomTemplate,
  deleteCustomTemplate,
  findCustomTemplate,
  listPublishedTemplates,
  listStudioTemplates,
  toCvTemplate,
  updateCustomTemplate,
  type CustomTemplateInput
} from './services/custom-templates'
import { listUsers, setUserRole } from './services/users'
import { hasAtLeastRole, type UserRole } from './roles'
import { templates } from './templates'

ensureSchema()

async function authenticatedUser(request: Request) {
  const identity = await resolveIdentity(request, request.headers)
  if (!identity) return null
  return ensureUser(identity)
}

async function requireRole(request: Request, minimum: UserRole) {
  const user = await authenticatedUser(request)
  if (!user) {
    return { user: null, response: jsonError(401, unauthorized) } as const
  }
  if (!hasAtLeastRole(user.role, minimum)) {
    return {
      user: null,
      response: jsonError(403, { error: `Akses ditolak. Role minimal: ${minimum}.` })
    } as const
  }
  return { user, response: null } as const
}

const unauthorized = { error: 'Please sign in to continue.' }

function jsonError(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}

const canvasBlockSchema = t.Object({
  id: t.Optional(t.String()),
  type: t.String(),
  x: t.Number(),
  y: t.Number(),
  w: t.Number(),
  h: t.Number(),
  label: t.Optional(t.String()),
  text: t.Optional(t.String()),
  fontSize: t.Optional(t.Number()),
  color: t.Optional(t.String()),
  align: t.Optional(t.Union([t.Literal('left'), t.Literal('center'), t.Literal('right')])),
  weight: t.Optional(t.Union([t.Literal('normal'), t.Literal('semibold'), t.Literal('bold')])),
  background: t.Optional(t.String())
})

const templateBodySchema = t.Object({
  name: t.Optional(t.String()),
  description: t.Optional(t.String()),
  category: t.Optional(t.Union([t.Literal('ats'), t.Literal('design')])),
  baseLayout: t.Optional(t.Union([
    t.Literal('classic'),
    t.Literal('sidebar'),
    t.Literal('header'),
    t.Literal('compact')
  ])),
  accent: t.Optional(t.String()),
  soft: t.Optional(t.String()),
  canvas: t.Optional(t.Array(canvasBlockSchema)),
  isPublished: t.Optional(t.Boolean())
})

export const app = new Elysia()
  .use(cors({
    origin: ['https://karsacv.rauliqbal.my.id', 'http://localhost:3000'],
    credentials: true
  }))
  .get('/health', () => ({ ok: true, service: 'karsacv-api' }))
  .get('/api/templates', async () => [
    ...templates,
    ...await listPublishedTemplates()
  ])
  .get('/api/state', async ({ request }) => {
    const user = await authenticatedUser(request)
    if (!user) return jsonError(401, unauthorized)
    return getState(user.clerkUserId)
  })
  .put('/api/profile', async ({ request, body }) => {
    const user = await authenticatedUser(request)
    if (!user) return jsonError(401, unauthorized)
    return saveUserProfile(user.clerkUserId, body)
  }, {
    body: t.Object({
      fullName: t.Optional(t.String()),
      avatarUrl: t.Optional(t.String())
    })
  })
  .put('/api/biodata', async ({ request, body }) => {
    const user = await authenticatedUser(request)
    if (!user) return jsonError(401, unauthorized)
    return saveBiodata(user.clerkUserId, body as BiodataPayload)
  }, {
    body: t.Object({
      profile: t.Optional(t.Any()),
      experiences: t.Optional(t.Array(t.Any())),
      education: t.Optional(t.Array(t.Any())),
      skills: t.Optional(t.Array(t.Any())),
      projects: t.Optional(t.Array(t.Any()))
    })
  })
  .post('/api/resumes', async ({ request, body }) => {
    const user = await authenticatedUser(request)
    if (!user) return jsonError(401, unauthorized)
    return createResume(user.clerkUserId, body)
  }, {
    body: t.Object({
      title: t.Optional(t.String()),
      templateId: t.Optional(t.String())
    })
  })
  .patch('/api/resumes/:id', async ({ request, params, body }) => {
    const user = await authenticatedUser(request)
    if (!user) return jsonError(401, unauthorized)
    return updateResume(user.clerkUserId, params.id, body)
  }, {
    body: t.Object({
      title: t.Optional(t.String()),
      templateId: t.Optional(t.String())
    })
  })
  .delete('/api/resumes/:id', async ({ request, params }) => {
    const user = await authenticatedUser(request)
    if (!user) return jsonError(401, unauthorized)
    return deleteResume(user.clerkUserId, params.id)
  })

  // Creator studio: drag-and-drop CV templates.
  .get('/api/studio/templates', async ({ request }) => {
    const gate = await requireRole(request, 'creator')
    if (gate.response) return gate.response
    return listStudioTemplates(gate.user.clerkUserId, gate.user.role === 'admin')
  })
  .post('/api/studio/templates', async ({ request, body }) => {
    const gate = await requireRole(request, 'creator')
    if (gate.response) return gate.response
    return createCustomTemplate(gate.user.clerkUserId, body as CustomTemplateInput)
  }, { body: templateBodySchema })
  .put('/api/studio/templates/:id', async ({ request, params, body }) => {
    const gate = await requireRole(request, 'creator')
    if (gate.response) return gate.response

    const existing = await findCustomTemplate(params.id)
    if (!existing) return jsonError(404, { error: 'Template tidak ditemukan.' })
    if (existing.ownerId !== gate.user.clerkUserId && gate.user.role !== 'admin') {
      return jsonError(403, { error: 'Anda hanya bisa mengubah template milik sendiri.' })
    }

    const updated = await updateCustomTemplate(params.id, body as CustomTemplateInput)
    return updated ?? jsonError(404, { error: 'Template tidak ditemukan.' })
  }, { body: templateBodySchema })
  .delete('/api/studio/templates/:id', async ({ request, params }) => {
    const gate = await requireRole(request, 'creator')
    if (gate.response) return gate.response

    const existing = await findCustomTemplate(params.id)
    if (!existing) return jsonError(404, { error: 'Template tidak ditemukan.' })
    if (existing.ownerId !== gate.user.clerkUserId && gate.user.role !== 'admin') {
      return jsonError(403, { error: 'Anda hanya bisa menghapus template milik sendiri.' })
    }

    await deleteCustomTemplate(params.id)
    return listStudioTemplates(gate.user.clerkUserId, gate.user.role === 'admin')
  })

  // Admin: user and role management.
  .get('/api/admin/users', async ({ request }) => {
    const gate = await requireRole(request, 'admin')
    if (gate.response) return gate.response
    return listUsers()
  })
  .patch('/api/admin/users/:id/role', async ({ request, params, body }) => {
    const gate = await requireRole(request, 'admin')
    if (gate.response) return gate.response

    if (params.id === gate.user.clerkUserId && body.role !== 'admin') {
      return jsonError(400, { error: 'Anda tidak bisa menurunkan role akun sendiri.' })
    }

    return setUserRole(params.id, body.role)
  }, {
    body: t.Object({
      role: t.Union([t.Literal('guest'), t.Literal('creator'), t.Literal('admin')])
    })
  })

  .get('/api/export/:resumeId/:format', async ({ request, params }) => {
    const user = await authenticatedUser(request)
    if (!user) return jsonError(401, unauthorized)

    const format = params.format.toLowerCase()
    if (!['pdf', 'docx', 'png'].includes(format)) {
      return jsonError(400, { error: 'Supported formats: pdf, docx, png.' })
    }

    const state = await getState(user.clerkUserId)
    const resume = state.resumes.find(item => item.id === params.resumeId)
    const custom = resume ? await findCustomTemplate(resume.templateId) : null
    const model = buildCvModel(state, params.resumeId, custom ? toCvTemplate(custom) : undefined)
    const filename = model.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cv'

    const bytes = format === 'pdf'
      ? await renderPdf(model)
      : format === 'docx'
        ? await renderDocx(model)
        : await renderPng(model)

    const contentTypes: Record<string, string> = {
      pdf: 'application/pdf',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      png: 'image/png'
    }

    return new Response(Buffer.from(bytes), {
      headers: {
        'Content-Type': contentTypes[format]!,
        'Content-Disposition': `attachment; filename="${filename}.${format}"`,
        'Cache-Control': 'no-store'
      }
    })
  })

export type App = typeof app
