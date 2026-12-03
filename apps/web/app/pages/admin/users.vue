<script setup lang="ts">
import type { AdminUser } from '~/types/api'
import type { UserRole } from '~/utils/roles'
import { roleOptions } from '~/utils/roles'

definePageMeta({ layout: 'dashboard' })

useSeoMeta({ title: 'Admin — Karsa CV' })

const { request } = useApi()
const { state, refresh } = useCvState()

const users = ref<AdminUser[]>([])
const loading = ref(true)
const busyId = ref('')
const notice = ref('')
const error = ref('')

const currentUserId = computed(() => state.value?.user?.clerkUserId ?? '')

const roleCounts = computed(() => roleOptions.map(option => ({
  ...option,
  count: users.value.filter(user => user.role === option.value).length
})))

const displayName = (user: AdminUser) => {
  return user.fullName || user.username || user.email?.split('@')[0] || user.clerkUserId
}

const initials = (user: AdminUser) => {
  return displayName(user)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')
}

const load = async () => {
  loading.value = true
  error.value = ''
  try {
    users.value = await request<AdminUser[]>('/api/admin/users')
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Gagal memuat daftar pengguna.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  if (!state.value) {
    try {
      await refresh()
    } catch {
      // The middleware already handles unauthenticated visitors.
    }
  }
  await load()
})

const changeRole = async (user: AdminUser, role: UserRole) => {
  if (role === user.role) return
  busyId.value = user.clerkUserId
  notice.value = ''
  error.value = ''
  try {
    users.value = await request<AdminUser[]>(`/api/admin/users/${user.clerkUserId}/role`, {
      method: 'PATCH',
      body: { role }
    })
    notice.value = `Role ${displayName(user)} sekarang ${roleLabel(role)}.`
    if (user.clerkUserId === currentUserId.value) await refresh()
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Gagal mengubah role.'
  } finally {
    busyId.value = ''
  }
}

const formatDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<template>
  <div class="space-y-8">
    <section>
      <UBadge
        color="primary"
        variant="subtle"
        size="sm"
        class="rounded-full"
      >
        Administrator
      </UBadge>
      <h1 class="font-display mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Kelola pengguna & role
      </h1>
      <p class="mt-2 max-w-3xl text-base leading-7 text-ink-muted">
        Guest membuat CV, Creator merancang template di studio, dan Admin mengelola semuanya.
        Perubahan role berlaku saat pengguna memuat ulang sesinya.
      </p>
    </section>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      :description="error"
      class="rounded-2xl"
    />
    <UAlert
      v-if="notice"
      color="success"
      variant="subtle"
      :description="notice"
      class="rounded-2xl"
    />

    <section class="grid gap-4 sm:grid-cols-3">
      <UCard
        v-for="item in roleCounts"
        :key="item.value"
        class="rounded-[14px] border border-outline shadow-soft"
      >
        <div class="flex items-center gap-3">
          <span class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <UIcon
              :name="item.icon"
              class="size-5"
            />
          </span>
          <div>
            <p class="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
              {{ item.label }}
            </p>
            <p class="font-display text-2xl font-bold text-ink">
              {{ item.count }}
            </p>
          </div>
        </div>
        <p class="mt-3 text-sm leading-6 text-ink-muted">
          {{ item.description }}
        </p>
      </UCard>
    </section>

    <UCard class="rounded-[14px] border border-outline shadow-soft">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-ink">
              Daftar pengguna
            </p>
            <p class="mt-1 text-xs text-ink-muted">
              {{ users.length }} akun terdaftar
            </p>
          </div>
          <UButton
            color="neutral"
            variant="outline"
            size="sm"
            class="rounded-xl"
            icon="i-lucide-refresh-cw"
            :loading="loading"
            @click="load"
          >
            Muat ulang
          </UButton>
        </div>
      </template>

      <div
        v-if="loading"
        class="space-y-3"
      >
        <div
          v-for="index in 4"
          :key="index"
          class="h-16 animate-pulse rounded-2xl bg-surface"
        />
      </div>

      <div
        v-else-if="!users.length"
        class="py-8 text-center text-sm text-ink-muted"
      >
        Belum ada pengguna.
      </div>

      <div
        v-else
        class="divide-y divide-outline"
      >
        <div
          v-for="user in users"
          :key="user.clerkUserId"
          class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
        >
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <UAvatar
              :src="user.avatarUrl || undefined"
              :alt="displayName(user)"
              :text="initials(user)"
              size="md"
            />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="truncate text-sm font-bold text-ink">
                  {{ displayName(user) }}
                </p>
                <UBadge
                  v-if="user.clerkUserId === currentUserId"
                  color="primary"
                  variant="subtle"
                  size="xs"
                  class="rounded-full"
                >
                  Anda
                </UBadge>
              </div>
              <p class="truncate text-xs text-ink-muted">
                {{ user.email || user.clerkUserId }}
              </p>
              <p class="mt-0.5 text-[11px] text-ink-subtle">
                Bergabung {{ formatDate(user.createdAt) }} · {{ user.clerkUserId }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 sm:shrink-0">
            <select
              :value="user.role"
              :disabled="busyId === user.clerkUserId"
              class="min-w-36 rounded-xl border border-outline bg-paper px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-sky-400 disabled:opacity-60"
              @change="changeRole(user, ($event.target as HTMLSelectElement).value as UserRole)"
            >
              <option
                v-for="option in roleOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
            <UIcon
              v-if="busyId === user.clerkUserId"
              name="i-lucide-loader-circle"
              class="size-4 animate-spin text-sky-700"
            />
          </div>
        </div>
      </div>
    </UCard>

    <UAlert
      color="primary"
      variant="subtle"
      class="rounded-2xl"
      icon="i-lucide-shield-check"
      title="Menetapkan admin pertama"
      description="Admin pertama bisa ditentukan lewat variabel ADMIN_USER_IDS atau ADMIN_EMAILS di apps/api/.env, atau dengan menjalankan db:seed yang menjadikan demo_user sebagai admin."
    />
  </div>
</template>
