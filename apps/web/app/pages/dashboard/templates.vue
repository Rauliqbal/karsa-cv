<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })

useSeoMeta({ title: 'Template CV — Karsa CV' })

const { state, loading, refresh, patchState } = useCvState()
const { request, download } = useApi()
const { templates, refresh: refreshTemplates, find } = useTemplates()

const activeId = ref('')
const busyTemplate = ref('')
const busyExport = ref('')
const notice = ref('')

const activeResume = computed(() => state.value?.resumes.find(item => item.isDefault) ?? state.value?.resumes[0])
const role = computed(() => state.value?.user?.role ?? 'guest')

onMounted(async () => {
  await Promise.all([
    state.value ? Promise.resolve() : refresh(),
    refreshTemplates()
  ])
  activeId.value = activeResume.value?.templateId ?? 'sky-ats'
})

watch(state, (value) => {
  if (value && !activeId.value) activeId.value = activeResume.value?.templateId ?? 'sky-ats'
}, { immediate: true })

const chooseTemplate = async (id: string) => {
  if (!activeResume.value || id === activeId.value) return
  busyTemplate.value = id
  notice.value = ''
  try {
    const next = await request<NonNullable<typeof state.value>>(`/api/resumes/${activeResume.value.id}`, {
      method: 'PATCH',
      body: { templateId: id }
    })
    patchState(next)
    activeId.value = id
    notice.value = `Template ${find(id).name} sekarang dipakai.`
  } catch (error) {
    notice.value = error instanceof Error ? error.message : 'Gagal mengganti template.'
  } finally {
    busyTemplate.value = ''
  }
}

const exportSelected = async (format: 'pdf' | 'docx' | 'png') => {
  if (!activeResume.value || !activeId.value) return
  busyExport.value = format
  try {
    const baseName = (state.value?.profile?.fullName || 'cv')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'cv'
    await download(`/api/export/${activeResume.value.id}/${format}`, `${baseName}-${activeId.value}.${format}`)
    notice.value = `CV berhasil diunduh sebagai ${format.toUpperCase()}.`
  } catch (error) {
    notice.value = error instanceof Error ? error.message : 'Unduhan gagal.'
  } finally {
    busyExport.value = ''
  }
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
        Template
      </UBadge>
      <h1 class="font-display mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Pilih template CV
      </h1>
      <p class="mt-2 max-w-3xl text-base leading-7 text-ink-muted">
        Gunakan template bawaan atau template custom dari studio. Data biodata Anda tidak berubah saat berpindah template.
      </p>

      <UAlert
        v-if="canUseTemplateStudio(role)"
        color="primary"
        variant="subtle"
        class="mt-5 rounded-2xl"
        icon="i-lucide-layers"
        title="Studio template tersedia"
        description="Anda punya akses creator. Buat template baru dengan cara drag and drop di kanvas."
      >
        <template #actions>
          <UButton
            to="/studio/templates"
            color="primary"
            size="sm"
            class="rounded-xl"
            icon="i-lucide-wand-sparkles"
          >
            Buka studio
          </UButton>
        </template>
      </UAlert>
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
        <p class="text-sm font-semibold text-ink">
          Template aktif
        </p>
        <p class="mt-0.5 text-base font-bold text-sky-700">
          {{ find(activeId).name }}
        </p>
      </div>
      <UButton
        v-for="format in (['pdf', 'docx', 'png'] as const)"
        :key="format"
        color="neutral"
        variant="subtle"
        size="sm"
        class="h-11 rounded-2xl"
        :loading="busyExport === format"
        :disabled="Boolean(busyExport) || !activeResume"
        @click="exportSelected(format)"
      >
        {{ format.toUpperCase() }}
      </UButton>
      <UButton
        to="/dashboard/preview"
        color="primary"
        size="sm"
        class="h-11 rounded-2xl"
        icon="i-lucide-eye"
      >
        Pratinjau
      </UButton>
    </div>

    <div
      v-for="group in ([
        { key: 'ats', title: 'Ramah ATS', description: 'Struktur sederhana, mudah dipetakan oleh sistem perekrutan.', icon: 'i-lucide-scan-search' },
        { key: 'design', title: 'Template desain', description: 'Karakter visual yang tetap menjaga keterbacaan.', icon: 'i-lucide-palette' }
      ] as const)"
      v-show="templates.some(template => template.category === group.key)"
      :key="group.key"
      class="space-y-5"
    >
      <div class="flex items-start gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <UIcon
            :name="group.icon"
            class="size-5"
          />
        </span>
        <div>
          <h2 class="font-display text-2xl font-bold text-ink">
            {{ group.title }}
          </h2>
          <p class="mt-1 text-sm text-ink-muted">
            {{ group.description }}
          </p>
        </div>
      </div>

      <div class="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <UCard
          v-for="template in templates.filter(item => item.category === group.key)"
          :key="template.id"
          class="overflow-hidden rounded-[14px] border border-outline shadow-soft"
          :class="activeId === template.id ? 'ring-2 ring-sky-500' : ''"
        >
          <div
            class="cv-paper relative h-44 overflow-hidden border-b border-outline p-5"
            :style="{ background: template.soft }"
          >
            <div
              v-if="template.layout === 'sidebar'"
              class="absolute inset-y-0 left-0 w-[30%] opacity-90"
              :style="{ background: '#FFFFFF' }"
            >
              <div
                class="absolute inset-y-0 right-0 w-1"
                :style="{ background: template.accent }"
              />
              <div
                class="mt-2 h-3 w-20 rounded-full"
                :style="{ background: template.accent }"
              />
              <div class="mt-4 space-y-2">
                <div class="h-1.5 w-16 rounded-full bg-surface" />
                <div class="h-1.5 w-14 rounded-full bg-surface" />
                <div class="h-1.5 w-16 rounded-full bg-surface" />
              </div>
            </div>

            <div
              v-if="template.layout === 'header'"
              class="absolute inset-x-0 top-0 h-12"
              :style="{ background: template.accent }"
            >
              <div class="ml-5 mt-4 h-2.5 w-28 rounded-full bg-white/80" />
            </div>

            <div
              class="relative h-full rounded-lg bg-white/80 p-4 shadow-sm"
              :class="[
                template.layout === 'sidebar' ? 'ml-[32%] w-[66%]' : 'w-full',
                template.layout === 'header' ? 'mt-8' : ''
              ]"
            >
              <div
                class="h-3 w-28 rounded-full"
                :style="{ background: template.accent }"
              />
              <div class="mt-1 h-1.5 w-20 rounded-full bg-surface" />
              <div class="mt-4 space-y-2">
                <div class="h-1.5 w-full rounded-full bg-surface" />
                <div class="h-1.5 w-4/5 rounded-full bg-surface" />
                <div class="h-1.5 w-2/3 rounded-full bg-surface" />
              </div>
              <div class="mt-4 flex gap-1.5">
                <div
                  class="size-4 rounded-full"
                  :style="{ background: template.soft }"
                />
                <div
                  class="size-4 rounded-full"
                  :style="{ background: template.accent, opacity: 0.3 }"
                />
              </div>
            </div>
          </div>

          <template #header>
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <p class="font-display text-lg font-bold text-ink">
                    {{ template.name }}
                  </p>
                  <UBadge
                    v-if="template.custom"
                    color="primary"
                    variant="subtle"
                    size="xs"
                    class="rounded-full"
                  >
                    Studio
                  </UBadge>
                </div>
                <p class="mt-1 text-sm leading-6 text-ink-muted">
                  {{ template.description }}
                </p>
              </div>
              <UBadge
                v-if="activeId === template.id"
                color="success"
                variant="subtle"
                size="xs"
                class="rounded-full"
              >
                Aktif
              </UBadge>
            </div>
          </template>

          <div class="flex flex-wrap gap-2">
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

          <template #footer>
            <UButton
              :color="activeId === template.id ? 'neutral' : 'primary'"
              :variant="activeId === template.id ? 'subtle' : 'solid'"
              block
              size="lg"
              class="h-12 rounded-2xl font-semibold"
              :loading="busyTemplate === template.id"
              :disabled="Boolean(busyTemplate) || !activeResume"
              @click="chooseTemplate(template.id)"
            >
              {{ activeId === template.id ? 'Sedang dipakai' : 'Pakai template ini' }}
            </UButton>
          </template>
        </UCard>
      </div>
    </div>

    <UAlert
      v-if="!state && !loading"
      color="warning"
      variant="subtle"
      title="Data belum tersedia"
      description="Buka halaman biodata terlebih dahulu agar CV Anda bisa disimpan."
      class="rounded-2xl"
    />
  </div>
</template>
