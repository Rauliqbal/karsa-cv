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
import { templates } from './templates'

ensureSchema()

async function authenticatedUserId(request: Request) {
  const identity = await resolveIdentity(request, request.headers)
  if (!identity) return null
  const user = await ensureUser(identity)
  return user.clerkUserId
}

const unauthorized = { error: 'Please sign in to continue.' }

function jsonError(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}

export const app = new Elysia()
  .use(cors({ origin: true, credentials: true }))
  .get('/health', () => ({ ok: true, service: 'karsacv-api' }))
  .get('/api/templates', () => templates)
  .get('/api/state', async ({ request }) => {
    const userId = await authenticatedUserId(request)
    if (!userId) return jsonError(401, unauthorized)
    return getState(userId)
  })
  .put('/api/profile', async ({ request, body }) => {
    const userId = await authenticatedUserId(request)
    if (!userId) return jsonError(401, unauthorized)
    return saveUserProfile(userId, body)
  }, {
    body: t.Object({
      fullName: t.Optional(t.String()),
      avatarUrl: t.Optional(t.String())
    })
  })
  .put('/api/biodata', async ({ request, body }) => {
    const userId = await authenticatedUserId(request)
    if (!userId) return jsonError(401, unauthorized)
    return saveBiodata(userId, body as BiodataPayload)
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
    const userId = await authenticatedUserId(request)
    if (!userId) return jsonError(401, unauthorized)
    return createResume(userId, body)
  }, {
    body: t.Object({
      title: t.Optional(t.String()),
      templateId: t.Optional(t.String())
    })
  })
  .patch('/api/resumes/:id', async ({ request, params, body }) => {
    const userId = await authenticatedUserId(request)
    if (!userId) return jsonError(401, unauthorized)
    return updateResume(userId, params.id, body)
  }, {
    body: t.Object({
      title: t.Optional(t.String()),
      templateId: t.Optional(t.String())
    })
  })
  .delete('/api/resumes/:id', async ({ request, params }) => {
    const userId = await authenticatedUserId(request)
    if (!userId) return jsonError(401, unauthorized)
    return deleteResume(userId, params.id)
  })
  .get('/api/export/:resumeId/:format', async ({ request, params }) => {
    const userId = await authenticatedUserId(request)
    if (!userId) return jsonError(401, unauthorized)

    const format = params.format.toLowerCase()
    if (!['pdf', 'docx', 'png'].includes(format)) {
      return jsonError(400, { error: 'Supported formats: pdf, docx, png.' })
    }

    const state = await getState(userId)
    const model = buildCvModel(state, params.resumeId)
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
