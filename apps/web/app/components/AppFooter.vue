<template>
  <USeparator
    icon="i-lucide-sparkles"
    class="border-outline"
  />
  <UFooter :ui="{ root: 'bg-white' }">
    <template #left>
      <p class="text-sm text-ink-subtle">
        © {{ new Date().getFullYear() }} Karsa CV. Dibuat untuk membuat_cv terasa lebih ringan.
      </p>
    </template>
    <template #right>
      <div class="flex items-center gap-1">
        <UButton
          to="/#features"
          variant="ghost"
          color="neutral"
          size="xs"
        >
          Fitur
        </UButton>
        <UButton
          to="/#templates"
          variant="ghost"
          color="neutral"
          size="xs"
        >
          Template
        </UButton>
        <UButton
          to="/sign-in"
          variant="ghost"
          color="neutral"
          size="xs"
        >
          Masuk
        </UButton>
      </div>
    </template>
  </UFooter>
</template>
