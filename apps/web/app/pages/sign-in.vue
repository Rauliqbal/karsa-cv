<script setup lang="ts">
import ClerkAuthCard from '~/components/ClerkAuthCard.vue'
import DemoAuthCard from '~/components/DemoAuthCard.vue'

const config = useRuntimeConfig()

useSeoMeta({ title: 'Masuk — Karsa CV' })

const mode = 'signIn' as const
const authComponent = computed(() => config.public.clerkEnabled ? ClerkAuthCard : DemoAuthCard)
</script>

<template>
  <AuthShell
    title="Selamat datang kembali."
    subtitle="Masuk untuk melanjutkan CV yang sedang Anda susun."
  >
    <component
      :is="authComponent"
      :mode="mode"
    />

    <p class="mt-6 text-center text-sm text-ink-muted">
      Belum punya akun?
      <NuxtLink
        to="/sign-up"
        class="font-semibold text-sky-700 hover:underline"
      >Daftar</NuxtLink>
    </p>
  </AuthShell>
</template>
