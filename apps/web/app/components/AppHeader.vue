<script setup lang="ts">
const auth = useAppAuth()
</script>

<template>
  <UHeader :ui="{ root: 'border-b border-[#e6e8e0] bg-[#fafaf6]/90 backdrop-blur dark:border-[#2a3732] dark:bg-[#101815]/90' }">
    <template #left>
      <NuxtLink
        to="/"
        class="rounded-full p-1 focus-visible:outline-3 outline-[#bfe3d3]"
      >
        <AppLogo class="h-9 w-auto" />
      </NuxtLink>
    </template>

    <nav class="hidden items-center gap-1 text-sm font-semibold text-[#4b5851] md:flex">
      <NuxtLink
        to="/#features"
        class="rounded-full px-3 py-2 hover:bg-[#eef8f3] hover:text-[#0b7a55] dark:text-[#b5c0ba] dark:hover:bg-[#1c2a24] dark:hover:text-[#8fd3b3]"
      >Fitur</NuxtLink>
      <NuxtLink
        to="/#template"
        class="rounded-full px-3 py-2 hover:bg-[#eef8f3] hover:text-[#0b7a55] dark:text-[#b5c0ba] dark:hover:bg-[#1c2a24] dark:hover:text-[#8fd3b3]"
      >Template</NuxtLink>
      <NuxtLink
        to="/#cara"
        class="rounded-full px-3 py-2 hover:bg-[#eef8f3] hover:text-[#0b7a55] dark:text-[#b5c0ba] dark:hover:bg-[#1c2a24] dark:hover:text-[#8fd3b3]"
      >Cara kerja</NuxtLink>
    </nav>

    <template #right>
      <NuxtLink to="/#faq" class="hidden rounded-full px-3 py-2 text-sm font-semibold text-[#4b5851] hover:bg-[#eef8f3] hover:text-[#0b7a55] dark:text-[#b5c0ba] dark:hover:bg-[#1c2a24] dark:hover:text-[#8fd3b3] lg:inline-flex">FAQ</NuxtLink>
      <UColorModeButton
        color="neutral"
        variant="ghost"
        size="sm"
        class="rounded-full"
      />
      <UButton
        v-if="auth.isSignedIn.value"
        to="/dashboard"
        color="primary"
        size="sm"
        class="rounded-full bg-[#0b7a55] px-5"
      >
        Dashboard
      </UButton>
      <template v-else>
        <UButton
          to="/sign-in"
          color="neutral"
          variant="ghost"
          size="sm"
          class="rounded-full"
        >
          Masuk
        </UButton>
        <UButton
          to="/sign-up"
          color="primary"
          size="sm"
          class="rounded-full bg-[#0b7a55] px-5"
        >
          Mulai gratis
        </UButton>
      </template>
    </template>
  </UHeader>
</template>
