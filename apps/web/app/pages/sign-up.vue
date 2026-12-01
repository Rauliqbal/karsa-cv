<script setup lang="ts">
import ClerkAuthCard from '~/components/ClerkAuthCard.vue'
import DemoAuthCard from '~/components/DemoAuthCard.vue'

const config = useRuntimeConfig()

useSeoMeta({ title: 'Daftar — Karsa CV' })

const mode = 'signUp' as const
const authComponent = computed(() => config.public.clerkEnabled ? ClerkAuthCard : DemoAuthCard)
</script>

<template>
  <AuthShell
    title="Mulai CV baru."
    subtitle="Buat akun dengan GitHub, atau username dan password."
  >
    <component
      :is="authComponent"
      :mode="mode"
    />

    <p class="mt-6 text-center text-sm text-ink-muted">
      Sudah punya akun?
      <NuxtLink
        to="/sign-in"
        class="font-semibold text-sky-700 hover:underline"
      >Masuk</NuxtLink>
    </p>
  </AuthShell>
</template>
