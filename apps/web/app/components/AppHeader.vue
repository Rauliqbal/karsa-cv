<script setup lang="ts">
const auth = useAppAuth()
</script>

<template>
  <UHeader :ui="{ root: 'border-outline/70 bg-white/90 backdrop-blur' }">
    <template #left>
      <NuxtLink
        to="/"
        class="rounded-xl p-1 focus-visible:outline-3 outline-sky-200"
      >
        <AppLogo class="h-9 w-auto" />
      </NuxtLink>
    </template>

    <nav class="hidden items-center gap-1 text-sm font-semibold text-ink-muted md:flex">
      <NuxtLink
        to="/#features"
        class="rounded-lg px-3 py-2 hover:bg-sky-50 hover:text-sky-700"
      >Fitur</NuxtLink>
      <NuxtLink
        to="/#templates"
        class="rounded-lg px-3 py-2 hover:bg-sky-50 hover:text-sky-700"
      >Template</NuxtLink>
      <NuxtLink
        to="/#how"
        class="rounded-lg px-3 py-2 hover:bg-sky-50 hover:text-sky-700"
      >Cara kerja</NuxtLink>
    </nav>

    <template #right>
      <UButton
        v-if="auth.isSignedIn.value"
        to="/dashboard"
        color="primary"
        size="sm"
        class="rounded-2xl px-4"
      >
        Dashboard
      </UButton>
      <template v-else>
        <UButton
          to="/sign-in"
          color="neutral"
          variant="ghost"
          size="sm"
          class="rounded-2xl"
        >
          Masuk
        </UButton>
        <UButton
          to="/sign-up"
          color="primary"
          size="sm"
          class="rounded-2xl px-4"
        >
          Mulai gratis
        </UButton>
      </template>
    </template>
  </UHeader>
</template>
