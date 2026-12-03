<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const auth = useAppAuth()
const route = useRoute()
const { state } = useCvState()

const role = computed(() => state.value?.user?.role ?? 'guest')

const links = computed(() => {
  const base = [
    { label: 'Ringkasan', to: '/dashboard', icon: 'i-lucide-layout-dashboard' },
    { label: 'Biodata', to: '/dashboard/biodata', icon: 'i-lucide-id-card' },
    { label: 'Template', to: '/dashboard/templates', icon: 'i-lucide-layout-template' },
    { label: 'Pratinjau', to: '/dashboard/preview', icon: 'i-lucide-eye' },
    { label: 'Profil', to: '/dashboard/profile', icon: 'i-lucide-user-round' }
  ]

  if (canUseTemplateStudio(role.value)) {
    base.splice(3, 0, { label: 'Studio', to: '/studio/templates', icon: 'i-lucide-layers' })
  }

  if (isAdminRole(role.value)) {
    base.push({ label: 'Admin', to: '/admin/users', icon: 'i-lucide-shield-check' })
  }

  return base
})

const isActive = (path: string) => path === '/dashboard'
  ? route.path === '/dashboard'
  : route.path.startsWith(path)

const menuItems = computed<DropdownMenuItem[]>(() => {
  const items: DropdownMenuItem[] = [
    { label: 'Profil', icon: 'i-lucide-user-round', to: '/dashboard/profile' },
    { label: 'Biodata', icon: 'i-lucide-id-card', to: '/dashboard/biodata' },
    { label: 'Template', icon: 'i-lucide-layout-template', to: '/dashboard/templates' }
  ]

  if (canUseTemplateStudio(role.value)) {
    items.push({ label: 'Studio template', icon: 'i-lucide-layers', to: '/studio/templates' })
  }

  if (isAdminRole(role.value)) {
    items.push({ label: 'Admin', icon: 'i-lucide-shield-check', to: '/admin/users' })
  }

  items.push(
    { type: 'separator' },
    { label: 'Keluar', icon: 'i-lucide-log-out', color: 'error', onSelect: () => auth.signOut() }
  )

  return items
})
</script>

<template>
  <div class="min-h-screen bg-ivory">
    <UHeader :ui="{ root: 'border-outline/70 bg-paper/90 backdrop-blur' }">
      <template #left>
        <NuxtLink
          to="/"
          class="rounded-xl p-1"
        >
          <AppLogo class="h-9 w-auto" />
        </NuxtLink>
      </template>

      <nav class="hidden items-center gap-1 md:flex">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors"
          :class="isActive(link.to)
            ? 'bg-sky-50 text-sky-700'
            : 'text-ink-muted hover:bg-surface hover:text-ink'"
        >
          <UIcon
            :name="link.icon"
            class="size-4"
          />
          {{ link.label }}
        </NuxtLink>
      </nav>

      <template #right>
        <UColorModeButton
          color="neutral"
          variant="ghost"
          size="sm"
          class="rounded-xl"
        />
        <UDropdownMenu
          :items="menuItems"
          :content="{ align: 'end' }"
        >
          <button
            type="button"
            class="flex items-center gap-2 rounded-full border border-outline bg-paper py-1 pr-2 pl-1 hover:bg-surface"
          >
            <UAvatar
              :src="auth.avatarUrl.value || undefined"
              :alt="auth.displayName.value"
              size="sm"
            />
            <span class="hidden text-sm font-semibold text-ink sm:block">{{ auth.displayName.value }}</span>
            <span class="hidden rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold tracking-wide text-sky-700 uppercase sm:block">
              {{ roleLabel(role) }}
            </span>
            <UIcon
              name="i-lucide-chevron-down"
              class="size-4 text-ink-subtle"
            />
          </button>
        </UDropdownMenu>
      </template>
    </UHeader>

    <UMain>
      <UContainer class="py-8 sm:py-12">
        <slot />
      </UContainer>
    </UMain>

    <div class="flex gap-1 overflow-x-auto border-t border-outline bg-paper px-4 py-3 md:hidden">
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold"
        :class="isActive(link.to) ? 'bg-sky-50 text-sky-700' : 'text-ink-muted'"
      >
        <UIcon
          :name="link.icon"
          class="size-4"
        />
        {{ link.label }}
      </NuxtLink>
    </div>
  </div>
</template>
