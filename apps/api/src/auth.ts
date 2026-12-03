import { createClerkClient } from '@clerk/backend'

const secretKey = process.env.CLERK_SECRET_KEY
const publishableKey = process.env.CLERK_PUBLISHABLE_KEY ?? process.env.NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const allowDevAuth = process.env.ALLOW_DEV_AUTH === 'true' || (!secretKey && process.env.NODE_ENV !== 'production')

// Clerk tolerates 5s of clock drift by default. Local machines with a slightly
// wrong clock would otherwise reject valid session tokens with
// "session-token-iat-in-the-future". Allow a configurable, modest tolerance.
function resolveClockSkew(): number {
  const raw = process.env.CLERK_CLOCK_SKEW_MS?.trim()
  if (raw) {
    const configured = Number(raw)
    if (Number.isFinite(configured) && configured >= 0) return configured
  }
  return 60_000
}

const clockSkewInMs = resolveClockSkew()

const clerk = secretKey
  ? createClerkClient({
      secretKey,
      publishableKey,
      sdkMetadata: { name: 'karsacv-api', version: '1.0.0' }
    })
  : null

export type AuthIdentity = {
  userId: string
  source: 'clerk' | 'dev'
}

export async function resolveIdentity(request: Request, headers: Headers): Promise<AuthIdentity | null> {
  const authorization = headers.get('authorization')

  if (clerk && authorization?.startsWith('Bearer ')) {
    try {
      const authorizedParties = process.env.CLERK_AUTHORIZED_PARTIES
        ?.split(',')
        .map(value => value.trim())
        .filter(Boolean)

      const state = await clerk.authenticateRequest(request, {
        ...(authorizedParties?.length ? { authorizedParties } : {}),
        clockSkewInMs
      } as Parameters<typeof clerk.authenticateRequest>[1] & { clockSkewInMs: number })
      const auth = state.toAuth()
      if (state.isAuthenticated && auth?.userId) {
        return { userId: auth.userId, source: 'clerk' }
      }

      if (process.env.NODE_ENV !== 'production') {
        const reason = 'reason' in state ? (state as { reason?: string }).reason : undefined
        console.warn('[auth] Clerk token rejected', reason ?? state.status)
      }
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[auth] Clerk authenticateRequest failed', error instanceof Error ? error.message : error)
      }
    }
  }

  const devUserId = headers.get('x-user-id')
  if (allowDevAuth && devUserId) {
    return { userId: devUserId, source: 'dev' }
  }

  if (process.env.NODE_ENV !== 'production') {
    if (!clerk) {
      console.warn('[auth] CLERK_SECRET_KEY tidak terbaca di apps/api')
    } else if (!authorization?.startsWith('Bearer ')) {
      console.warn('[auth] Header Authorization Bearer tidak dikirim oleh client')
    }
  }

  return null
}

export async function getClerkUser(userId: string) {
  if (!clerk) return null
  try {
    return await clerk.users.getUser(userId)
  } catch {
    return null
  }
}

export const clerkConfigured = Boolean(clerk)
