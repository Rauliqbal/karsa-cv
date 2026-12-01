import { useAuth, useUser } from '@clerk/nuxt/composables'
import type { ComputedRef } from 'vue'

type DemoUser = {
  id: string
  name: string
  email: string
}

export type AppAuth = {
  isLoaded: ComputedRef<boolean>
  isSignedIn: ComputedRef<boolean>
  displayName: ComputedRef<string>
  email: ComputedRef<string>
  avatarUrl: ComputedRef<string>
  getToken: () => Promise<string | null>
  signInDemo: (user: DemoUser) => Promise<void>
  signOut: () => Promise<void>
}

export function useAppAuth(): AppAuth {
  const config = useRuntimeConfig()

  if (!config.public.clerkEnabled) {
    const demoUser = useCookie<DemoUser | null>('karsacv-demo-user', { default: () => null })

    return {
      isLoaded: computed(() => true),
      isSignedIn: computed(() => Boolean(demoUser.value)),
      displayName: computed(() => demoUser.value?.name ?? 'Friend'),
      email: computed(() => demoUser.value?.email ?? ''),
      avatarUrl: computed(() => ''),
      getToken: async () => null,
      signInDemo: async (user) => {
        demoUser.value = user
        await navigateTo('/dashboard')
      },
      signOut: async () => {
        demoUser.value = null
        await navigateTo('/')
      }
    }
  }

  const { isLoaded, isSignedIn, getToken, signOut: clerkSignOut } = useAuth()
  const { user } = useUser()

  return {
    isLoaded: computed(() => Boolean(isLoaded.value)),
    isSignedIn: computed(() => Boolean(isSignedIn.value)),
    displayName: computed(() => {
      const current = user.value
      if (!current) return 'Friend'
      return [current.firstName, current.lastName].filter(Boolean).join(' ')
        || current.username
        || current.emailAddresses?.[0]?.emailAddress
        || 'Friend'
    }),
    email: computed(() => user.value?.emailAddresses?.[0]?.emailAddress ?? ''),
    avatarUrl: computed(() => user.value?.imageUrl ?? ''),
    getToken: async () => getToken.value(),
    signInDemo: async () => {
      await navigateTo('/dashboard')
    },
    signOut: async () => {
      await clerkSignOut.value()
      await navigateTo('/')
    }
  }
}
