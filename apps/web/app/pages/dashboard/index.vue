<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })

useSeoMeta({ title: 'Dashboard — Karsa CV' })

const auth = useAppAuth()
const { state, loading, refresh } = useCvState()
const { download } = useApi()
const { find, refresh: refreshTemplates } = useTemplates()

const busy = ref('')
const notice = ref('')

const activeResume = computed(() => state.value?.resumes.find(item => item.isDefault) ?? state.value?.resumes[0])
const template = computed(() => find(activeResume.value?.templateId))
const profile = computed(() => state.value?.profile)

const stats = computed(() => [
  { label: 'Pengalaman', value: state.value?.experiences.length ?? 0, icon: 'i-lucide-briefcase-business' },
  { label: 'Pendidikan', value: state.value?.education.length ?? 0, icon: 'i-lucide-graduation-cap' },
  { label: 'Keahlian', value: state.value?.skills.length ?? 0, icon: 'i-lucide-sparkles' },
  { label: 'Proyek', value: state.value?.projects.length ?? 0, icon: 'i-lucide-folder-kanban' }
])

const completion = computed(() => {
  const checks = [
    Boolean(profile.value?.fullName),
    Boolean(profile.value?.headline),
    Boolean(profile.value?.summary),
    Boolean(profile.value?.email || profile.value?.phone),
    (state.value?.experiences.length ?? 0) > 0,
    (state.value?.education.length ?? 0) > 0,
    (state.value?.skills.length ?? 0) > 0
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
})

const missing = computed(() => {
  const items: string[] = []
  if (!profile.value?.fullName) items.push('nama lengkap')
  if (!profile.value?.headline) items.push('headline')
  if (!profile.value?.summary) items.push('ringkasan profil')
  if (!profile.value?.email && !profile.value?.phone) items.push('kontak')
  if (!state.value?.experiences.length) items.push('satu pengalaman')
  if (!state.value?.education.length) items.push('riwayat pendidikan')
  if (!state.value?.skills.length) items.push('keahlian')
  return items
})

const exportCv = async (format: 'pdf' | 'docx' | 'png') => {
  if (!activeResume.value) return
  busy.value = format
  notice.value = ''
  try {
    const baseName = (profile.value?.fullName || auth.displayName.value || 'cv')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'cv'
    await download(
      `/api/export/${activeResume.value.id}/${format}`,
      `${baseName}.${format}`
    )
    notice.value = `CV berhasil diunduh sebagai ${format.toUpperCase()}.`
  } catch (error) {
    notice.value = error instanceof Error ? error.message : 'Unduhan gagal. Coba lagi.'
  } finally {
    busy.value = ''
  }
}

onMounted(() => {
  if (auth.isSignedIn.value && !state.value) refresh()
  refreshTemplates()
})

watch(() => auth.isSignedIn.value, (signedIn) => {
  if (signedIn && !state.value) refresh()
})
</script>

<template>
  <div class="space-y-8">
    <section class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <UBadge
          color="primary"
          variant="subtle"
          size="sm"
          class="rounded-full"
        >
          Ruang kerja Anda
        </UBadge>
        <h1 class="font-display mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Halo, {{ auth.displayName.value }}.
        </h1>
        <p class="mt-2 max-w-2xl text-base leading-7 text-ink-muted">
          Lanjutkan CV Anda dari sini. Data yang sudah diisi tersimpan dan bisa dipakai semua template.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <UButton
          to="/dashboard/biodata"
          color="primary"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-pencil-line"
        >
          Isi biodata
        </UButton>
        <UButton
          to="/dashboard/preview"
          color="neutral"
          variant="outline"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-eye"
        >
          Lihat CV
        </UButton>
      </div>
    </section>

    <UAlert
      v-if="notice"
      :color="notice.startsWith('CV berhasil') ? 'success' : 'error'"
      variant="subtle"
      :description="notice"
      class="rounded-2xl"
      :ui="{ root: 'min-h-14' }"
    />

    <section class="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm font-semibold text-ink-subtle">
                Kelengkapan biodata
              </p>
              <p class="font-display mt-1 text-2xl font-bold text-ink">
                {{ completion }}%
              </p>
            </div>
            <UBadge
              :color="completion >= 85 ? 'success' : completion >= 50 ? 'primary' : 'warning'"
              variant="subtle"
              class="rounded-full"
            >
              {{ completion >= 85 ? 'Siap dipakai' : completion >= 50 ? 'Hampir lengkap' : 'Perlu dilengkapi' }}
            </UBadge>
          </div>
        </template>

        <div class="h-3 w-full overflow-hidden rounded-full bg-surface">
          <div
            class="h-full rounded-full bg-sky-500 transition-[width] duration-500"
            :style="{ width: `${completion}%` }"
          />
        </div>

        <p class="mt-4 text-sm leading-6 text-ink-muted">
          <template v-if="missing.length">
            Masih bisa ditambahkan: <span class="font-semibold text-ink">{{ missing.join(', ') }}</span>.
          </template>
          <template v-else>
            Semua bagian penting sudah terisi. Pilih template dan unduh CV Anda.
          </template>
        </p>
      </UCard>

      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <p class="text-sm font-semibold text-ink-subtle">
            Ringkasan data
          </p>
        </template>
        <div class="grid grid-cols-2 gap-3">
          <div
            v-for="item in stats"
            :key="item.label"
            class="rounded-2xl bg-surface/70 p-4"
          >
            <UIcon
              :name="item.icon"
              class="size-5 text-sky-600"
            />
            <p class="font-display mt-2 text-2xl font-bold text-ink">
              {{ item.value }}
            </p>
            <p class="text-xs font-semibold text-ink-subtle">
              {{ item.label }}
            </p>
          </div>
        </div>
      </UCard>
    </section>

    <section class="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <div class="flex items-center justify-between">
            <p class="text-sm font-semibold text-ink-subtle">
              Template aktif
            </p>
            <UButton
              to="/dashboard/templates"
              variant="ghost"
              color="primary"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
            >
              Ganti
            </UButton>
          </div>
        </template>

        <div
          v-if="loading && !state"
          class="space-y-3"
        >
          <div class="h-5 w-40 animate-pulse rounded-full bg-surface" />
          <div class="h-3 w-full animate-pulse rounded-full bg-surface" />
          <div class="h-3 w-4/5 animate-pulse rounded-full bg-surface" />
        </div>

        <template v-else>
          <div class="flex items-center gap-3">
            <span
              class="size-11 rounded-2xl"
              :style="{ background: template.soft }"
            >
              <span
                class="m-auto block size-5 rounded-md"
                :style="{ background: template.accent }"
              />
            </span>
            <div>
              <p class="font-display text-lg font-bold text-ink">
                {{ template.name }}
              </p>
              <p class="text-sm text-ink-muted">
                {{ template.category === 'ats' ? 'Ramah ATS' : 'Template desain' }}
              </p>
            </div>
          </div>
          <p class="mt-4 text-sm leading-6 text-ink-muted">
            {{ template.description }}
          </p>
          <div class="mt-4 flex flex-wrap gap-2">
            <UBadge
              v-for="item in template.highlights"
              :key="item"
              color="neutral"
              variant="subtle"
              size="xs"
              class="rounded-full"
            >
              {{ item }}
            </UBadge>
          </div>
        </template>
      </UCard>

      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <div>
            <p class="text-sm font-semibold text-ink-subtle">
              Unduh CV
            </p>
            <p class="mt-1 text-xs leading-5 text-ink-muted">
              Memakai template aktif dan data biodata terbaru.
            </p>
          </div>
        </template>

        <div class="grid gap-3 sm:grid-cols-3">
          <UButton
            v-for="format in (['pdf', 'docx', 'png'] as const)"
            :key="format"
            color="neutral"
            variant="subtle"
            size="lg"
            class="h-14 rounded-2xl text-base font-semibold"
            :icon="format === 'pdf' ? 'i-lucide-file-text' : format === 'docx' ? 'i-lucide-file-pen-line' : 'i-lucide-image'"
            :loading="busy === format"
            :disabled="Boolean(busy) || !activeResume"
            @click="exportCv(format)"
          >
            {{ format.toUpperCase() }}
          </UButton>
        </div>
        <p class="mt-4 text-xs leading-5 text-ink-subtle">
          DOCX untuk diedit, PNG untuk dibagikan, PDF untuk dikirim.
        </p>
      </UCard>
    </section>

    <section v-if="state && activeResume">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h2 class="font-display text-xl font-bold text-ink">
            Pratinjau cepat
          </h2>
          <p class="text-sm text-ink-muted">
            Gambaran hasil akhir sebelum diunduh.
          </p>
        </div>
        <UButton
          to="/dashboard/preview"
          variant="ghost"
          color="primary"
          size="sm"
        >
          Buka penuh
        </UButton>
      </div>
      <div class="mx-auto w-full max-w-2xl">
        <CvPreview
          :state="state"
          :template="template"
        />
      </div>
    </section>
  </div>
</template>
