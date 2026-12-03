<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })

useSeoMeta({ title: 'Pratinjau CV — Karsa CV' })

const { state, loading, refresh } = useCvState()
const { download } = useApi()
const { find, refresh: refreshTemplates } = useTemplates()

const busy = ref('')
const notice = ref('')

const activeResume = computed(() => state.value?.resumes.find(item => item.isDefault) ?? state.value?.resumes[0])
const template = computed(() => find(activeResume.value?.templateId))

onMounted(() => {
  if (!state.value) refresh()
  refreshTemplates()
})

const exportCv = async (format: 'pdf' | 'docx' | 'png') => {
  if (!activeResume.value) return
  busy.value = format
  notice.value = ''
  try {
    const baseName = (state.value?.profile?.fullName || 'cv')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'cv'
    await download(`/api/export/${activeResume.value.id}/${format}`, `${baseName}.${format}`)
    notice.value = `CV berhasil diunduh sebagai ${format.toUpperCase()}.`
  } catch (error) {
    notice.value = error instanceof Error ? error.message : 'Unduhan gagal.'
  } finally {
    busy.value = ''
  }
}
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
          Pratinjau langsung
        </UBadge>
        <h1 class="font-display mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          CV Anda
        </h1>
        <p class="mt-2 max-w-2xl text-base leading-7 text-ink-muted">
          Cek kembali susunan dan keterbacaan CV sebelum mengunduh. Pratinjau ini memakai template yang sedang aktif.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <UButton
          to="/dashboard/biodata"
          color="neutral"
          variant="outline"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-pencil-line"
        >
          Sunting data
        </UButton>
        <UButton
          to="/dashboard/templates"
          color="primary"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-layout-template"
        >
          Ganti template
        </UButton>
      </div>
    </section>

    <UAlert
      v-if="notice"
      :color="notice.includes('berhasil') ? 'success' : 'primary'"
      variant="subtle"
      :description="notice"
      class="rounded-2xl"
    />

    <div class="flex flex-wrap items-center gap-3 rounded-[14px] border border-outline bg-paper p-4 shadow-soft">
      <div class="mr-auto">
        <p class="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
          Template aktif
        </p>
        <p class="mt-1 text-base font-bold text-ink">
          {{ template.name }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="format in (['pdf', 'docx', 'png'] as const)"
          :key="format"
          color="neutral"
          variant="subtle"
          size="sm"
          class="h-11 rounded-2xl"
          :icon="format === 'pdf' ? 'i-lucide-file-text' : format === 'docx' ? 'i-lucide-file-pen-line' : 'i-lucide-image'"
          :loading="busy === format"
          :disabled="Boolean(busy) || !activeResume"
          @click="exportCv(format)"
        >
          {{ format.toUpperCase() }}
        </UButton>
      </div>
    </div>

    <div class="rounded-[14px] border border-outline bg-surface/60 p-4 sm:p-8">
      <div
        v-if="loading && !state"
        class="mx-auto aspect-[1/1.414] w-full max-w-2xl animate-pulse rounded-2xl bg-paper shadow-soft"
      />
      <CvPreview
        v-else-if="state"
        :state="state"
        :template="template"
      />
      <UAlert
        v-else
        color="warning"
        variant="subtle"
        title="Belum ada data untuk ditampilkan"
        description="Isi biodata terlebih dahulu, lalu kembali ke halaman ini."
        class="rounded-2xl"
      />
    </div>

    <p class="text-center text-sm text-ink-subtle">
      Hasil unduhan dibuat dari data yang sama. DOCX dapat diedit, PNG untuk berbagi, PDF untuk dikirim.
    </p>
  </div>
</template>
