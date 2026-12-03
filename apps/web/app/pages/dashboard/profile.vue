<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })

useSeoMeta({ title: 'Profile — Karsa CV' })

const auth = useAppAuth()
const { state, refresh, patchState } = useCvState()
const { request } = useApi()

const fullName = ref('')
const avatarUrl = ref('')
const saving = ref(false)
const notice = ref('')
const hydrated = ref(false)

onMounted(async () => {
  if (!state.value) await refresh()
  if (state.value && !hydrated.value) {
    fullName.value = state.value.profile?.fullName || state.value.user?.fullName || auth.displayName.value
    avatarUrl.value = state.value.user?.avatarUrl || ''
    hydrated.value = true
  }
})

const save = async () => {
  saving.value = true
  notice.value = ''
  try {
    const next = await request<NonNullable<typeof state.value>>('/api/profile', {
      method: 'PUT',
      body: { fullName: fullName.value, avatarUrl: avatarUrl.value }
    })
    patchState(next)
    notice.value = 'Profile tersimpan.'
  } catch (error) {
    notice.value = error instanceof Error ? error.message : 'Gagal menyimpan profile.'
  } finally {
    saving.value = false
  }
}

const accountFields = computed(() => {
  const role = state.value?.user?.role ?? 'guest'
  return [
    { label: 'Nama tampilan', value: auth.displayName.value, icon: 'i-lucide-user-round' },
    { label: 'Email akun', value: auth.email.value || state.value?.user?.email || '—', icon: 'i-lucide-mail' },
    { label: 'Username Clerk', value: state.value?.user?.username || '—', icon: 'i-lucide-at-sign' },
    { label: 'Role', value: roleLabel(role), icon: roleOption(role).icon }
  ]
})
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
        Akun Anda
      </UBadge>
      <h1 class="font-display mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Profile
      </h1>
      <p class="mt-2 max-w-3xl text-base leading-7 text-ink-muted">
        Data akun dipakai untuk menyiapkan CV pertama. Anda bisa memperbarui nama dan foto profil di sini.
      </p>
    </section>

    <UAlert
      v-if="notice"
      :color="notice === 'Profile tersimpan.' ? 'success' : 'primary'"
      variant="subtle"
      :description="notice"
      class="rounded-2xl"
    />

    <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <div class="flex items-start gap-3">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
              <UIcon
                name="i-lucide-id-card"
                class="size-5"
              />
            </span>
            <div>
              <h2 class="font-display text-xl font-bold text-ink">
                Informasi profil
              </h2>
              <p class="mt-1 text-sm leading-6 text-ink-muted">
                Nama ini yang muncul di bagian atas CV.
              </p>
            </div>
          </div>
        </template>

        <form
          class="space-y-5"
          @submit.prevent="save"
        >
          <UFormField label="Nama lengkap">
            <UInput
              v-model="fullName"
              size="lg"
              placeholder="Maya Putri"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="URL foto profil"
            hint="Opsional"
          >
            <UInput
              v-model="avatarUrl"
              size="lg"
              placeholder="https://..."
              class="w-full"
            />
          </UFormField>

          <div class="flex items-center gap-3 rounded-2xl bg-surface/70 p-4">
            <UAvatar
              :src="avatarUrl || undefined"
              :alt="fullName || 'Foto profil'"
              size="lg"
            />
            <div>
              <p class="text-sm font-bold text-ink">
                {{ fullName || 'Nama Anda' }}
              </p>
              <p class="text-xs text-ink-muted">
                Pratinjau foto profil
              </p>
            </div>
          </div>

          <UButton
            type="submit"
            color="primary"
            size="lg"
            class="h-12 rounded-2xl"
            icon="i-lucide-save"
            :loading="saving"
          >
            Simpan profile
          </UButton>
        </form>
      </UCard>

      <div class="space-y-6">
        <UCard class="rounded-[14px] border border-outline shadow-soft">
          <template #header>
            <div class="flex items-start gap-3">
              <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-leaf-soft text-leaf-deep">
                <UIcon
                  name="i-lucide-shield-check"
                  class="size-5"
                />
              </span>
              <div>
                <h2 class="font-display text-xl font-bold text-ink">
                  Akun
                </h2>
                <p class="mt-1 text-sm text-ink-muted">
                  Info dari Clerk dan database lokal.
                </p>
              </div>
            </div>
          </template>

          <dl class="space-y-4">
            <div
              v-for="item in accountFields"
              :key="item.label"
              class="flex items-start gap-3"
            >
              <UIcon
                :name="item.icon"
                class="mt-0.5 size-5 shrink-0 text-ink-subtle"
              />
              <div class="min-w-0">
                <dt class="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
                  {{ item.label }}
                </dt>
                <dd class="mt-0.5 truncate text-sm font-semibold text-ink">
                  {{ item.value }}
                </dd>
              </div>
            </div>
          </dl>
        </UCard>

        <UCard class="rounded-[14px] border border-outline bg-sky-50/70 shadow-soft">
          <template #header>
            <p class="font-display text-lg font-bold text-ink">
              Kenapa dua nama?
            </p>
          </template>
          <p class="text-sm leading-7 text-ink-muted">
            Nama akun dipakai untuk masuk. Nama di biodata adalah nama yang tercetak di CV.
            Keduanya bisa berbeda, dan keduanya bisa diubah kapan saja.
          </p>
          <UButton
            to="/dashboard/biodata"
            color="primary"
            variant="subtle"
            class="mt-5 h-11 rounded-2xl"
            trailing-icon="i-lucide-arrow-right"
          >
            Sunting biodata
          </UButton>
        </UCard>
      </div>
    </div>
  </div>
</template>
