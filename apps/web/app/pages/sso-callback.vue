<script setup lang="ts">
import { useClerk } from '@clerk/nuxt/composables'

const config = useRuntimeConfig()
const route = useRoute()
const clerk = useClerk()
const error = ref('')

onMounted(async () => {
  if (!config.public.clerkEnabled) {
    await navigateTo('/dashboard')
    return
  }

  const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
    ? route.query.redirect
    : '/dashboard'

  try {
    const client = clerk.value as unknown as {
      handleRedirectCallback?: (params?: Record<string, unknown>) => Promise<unknown>
    } | null

    if (!client?.handleRedirectCallback) {
      error.value = 'Clerk belum siap. Silakan muat ulang halaman.'
      return
    }

    await client.handleRedirectCallback({
      signInUrl: '/sign-in',
      signUpUrl: '/sign-up',
      signInFallbackRedirectUrl: redirect,
      signUpFallbackRedirectUrl: redirect
    })
    await navigateTo(redirect)
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Autentikasi tidak dapat diselesaikan.'
  }
})

useSeoMeta({ title: 'Memproses masuk — Karsa CV' })
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-paper px-5">
    <UCard class="w-full max-w-md rounded-[14px] border border-outline shadow-soft">
      <div class="py-6 text-center">
        <span class="mx-auto flex size-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <UIcon
            name="i-lucide-loader-circle"
            class="size-6 animate-spin"
          />
        </span>
        <h1 class="font-display mt-4 text-xl font-bold text-ink">
          Memproses masuk...
        </h1>
        <p class="mt-2 text-sm text-ink-muted">
          Sedang menyelesaikan tanda tangan tunggal dengan Clerk.
        </p>
        <UAlert
          v-if="error"
          color="error"
          variant="subtle"
          :description="error"
          class="mt-5 rounded-2xl"
        />
      </div>
    </UCard>
  </div>
</template>
