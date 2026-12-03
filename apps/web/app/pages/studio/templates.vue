<script setup lang="ts">
import type { ApiState, StudioTemplate } from '~/types/api'
import type { CanvasBlock, CanvasBlockType, CvTemplate, CvTemplateLayout } from '~/utils/templates'
import {
  canvasBlockMeta,
  canvasBlockTypes,
  cloneCanvasBlocks,
  createCanvasBlock,
  createDefaultCanvasBlocks
} from '~/utils/templates'

definePageMeta({ layout: 'dashboard' })

useSeoMeta({ title: 'Studio Template — Karsa CV' })

const { request } = useApi()
const { state, refresh: refreshState } = useCvState()
const { refresh: refreshTemplates } = useTemplates()

const saved = ref<StudioTemplate[]>([])
const loading = ref(true)
const saving = ref(false)
const notice = ref('')
const error = ref('')

const form = reactive({
  id: '',
  name: 'Template baru',
  description: 'Template CV buatan saya.',
  accent: '#173D32',
  soft: '#E7EFEA',
  baseLayout: 'classic' as CvTemplateLayout,
  category: 'design' as 'ats' | 'design',
  isPublished: true
})

const blocks = ref<CanvasBlock[]>(createDefaultCanvasBlocks(form.accent, form.soft))
const selectedId = ref('')
const canvasRef = ref<HTMLElement | null>(null)
const previousAccent = ref(form.accent)
const previousSoft = ref(form.soft)

const previewTemplate = computed<CvTemplate>(() => ({
  id: form.id || 'studio-preview',
  name: form.name,
  category: form.category,
  description: form.description,
  accent: form.accent,
  soft: form.soft,
  layout: form.baseLayout,
  highlights: ['Canvas custom'],
  canvas: blocks.value,
  custom: true,
  isPublished: form.isPublished
}))

const previewState = computed<ApiState | null>(() => state.value)
const selected = computed(() => blocks.value.find(block => block.id === selectedId.value) ?? null)
const selectedMeta = computed(() => canvasBlockMeta.find(meta => meta.type === selected.value?.type))

const layoutOptions: { value: CvTemplateLayout, label: string }[] = [
  { value: 'classic', label: 'Classic — satu kolom (paling ATS)' },
  { value: 'compact', label: 'Compact — padat dengan judul berwarna' },
  { value: 'sidebar', label: 'Sidebar — dua kolom dengan rail' },
  { value: 'header', label: 'Header — banner berwarna di atas' }
]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const load = async () => {
  loading.value = true
  error.value = ''
  try {
    saved.value = await request<StudioTemplate[]>('/api/studio/templates')
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Gagal memuat template studio.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  if (!state.value) {
    try {
      await refreshState()
    } catch {
      // Preview falls back to placeholder content.
    }
  }
  await load()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  stopDrag()
  window.removeEventListener('keydown', onKeydown)
})

const resetPreviousColors = () => {
  previousAccent.value = form.accent
  previousSoft.value = form.soft
}

const startNew = () => {
  form.id = ''
  form.name = 'Template baru'
  form.description = 'Template CV buatan saya.'
  form.accent = '#173D32'
  form.soft = '#E7EFEA'
  form.baseLayout = 'classic'
  form.category = 'design'
  form.isPublished = true
  blocks.value = createDefaultCanvasBlocks(form.accent, form.soft)
  selectedId.value = ''
  resetPreviousColors()
  notice.value = 'Kanvas baru siap. Seret blok dari panel kiri.'
  error.value = ''
}

const editTemplate = (template: StudioTemplate) => {
  form.id = template.id
  form.name = template.name
  form.description = template.description
  form.accent = template.accent
  form.soft = template.soft
  form.baseLayout = template.layout
  form.category = template.category
  form.isPublished = template.isPublished ?? true
  blocks.value = cloneCanvasBlocks(template.canvas)
  selectedId.value = ''
  resetPreviousColors()
  notice.value = `Mengedit “${template.name}”.`
  error.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const save = async () => {
  saving.value = true
  notice.value = ''
  error.value = ''
  try {
    const body = {
      name: form.name,
      description: form.description,
      accent: form.accent,
      soft: form.soft,
      baseLayout: form.baseLayout,
      category: form.category,
      isPublished: form.isPublished,
      canvas: blocks.value
    }

    const result = form.id
      ? await request<StudioTemplate>(`/api/studio/templates/${form.id}`, { method: 'PUT', body })
      : await request<StudioTemplate>('/api/studio/templates', { method: 'POST', body })

    form.id = result.id
    saved.value = await request<StudioTemplate[]>('/api/studio/templates')
    await refreshTemplates()
    notice.value = `Template “${result.name}” tersimpan dan siap dipakai.`
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Gagal menyimpan template.'
  } finally {
    saving.value = false
  }
}

const removeTemplate = async (template: StudioTemplate) => {
  if (!window.confirm(`Hapus template “${template.name}”? CV yang sudah memakainya akan kembali ke template bawaan.`)) {
    return
  }
  error.value = ''
  try {
    saved.value = await request<StudioTemplate[]>(`/api/studio/templates/${template.id}`, { method: 'DELETE' })
    if (form.id === template.id) startNew()
    await refreshTemplates()
    notice.value = 'Template dihapus.'
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Gagal menghapus template.'
  }
}

const addBlock = (type: CanvasBlockType, position?: { x?: number, y?: number }) => {
  const block = createCanvasBlock(type, position, { accent: form.accent, soft: form.soft })
  block.x = clamp(position?.x ?? block.x, 0, 100 - block.w)
  block.y = clamp(position?.y ?? block.y, 0, 100 - block.h)
  blocks.value.push(block)
  selectedId.value = block.id
}

const onPaletteDragStart = (event: DragEvent, type: CanvasBlockType) => {
  event.dataTransfer?.setData('text/plain', type)
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy'
}

const onCanvasDrop = (event: DragEvent) => {
  const type = event.dataTransfer?.getData('text/plain') as CanvasBlockType
  if (!canvasBlockTypes.includes(type)) return
  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return
  addBlock(type, {
    x: clamp(((event.clientX - rect.left) / rect.width) * 100 - 10, 0, 90),
    y: clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 92)
  })
}

type DragState = {
  mode: 'move' | 'resize'
  id: string
  startX: number
  startY: number
  origin: CanvasBlock
  width: number
  height: number
}

const drag = ref<DragState | null>(null)

const startDrag = (event: PointerEvent, block: CanvasBlock, mode: 'move' | 'resize') => {
  if (event.button !== 0 || !canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  selectedId.value = block.id
  drag.value = {
    mode,
    id: block.id,
    startX: event.clientX,
    startY: event.clientY,
    origin: { ...block },
    width: rect.width,
    height: rect.height
  }
  event.preventDefault()
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', stopDrag, { once: true })
}

const onPointerMove = (event: PointerEvent) => {
  const current = drag.value
  if (!current) return
  const block = blocks.value.find(item => item.id === current.id)
  if (!block) return

  const dx = ((event.clientX - current.startX) / current.width) * 100
  const dy = ((event.clientY - current.startY) / current.height) * 100

  if (current.mode === 'move') {
    block.x = clamp(current.origin.x + dx, 0, 100 - current.origin.w)
    block.y = clamp(current.origin.y + dy, 0, 100 - current.origin.h)
  } else {
    block.w = clamp(current.origin.w + dx, 3, 100 - current.origin.x)
    block.h = clamp(current.origin.h + dy, 2, 100 - current.origin.y)
  }
}

const stopDrag = () => {
  drag.value = null
  window.removeEventListener('pointermove', onPointerMove)
}

const removeSelected = () => {
  if (!selectedId.value) return
  blocks.value = blocks.value.filter(block => block.id !== selectedId.value)
  selectedId.value = ''
}

const duplicateSelected = () => {
  const current = selected.value
  if (!current) return
  const copy: CanvasBlock = {
    ...current,
    id: createCanvasBlock(current.type).id,
    x: clamp(current.x + 2, 0, 100 - current.w),
    y: clamp(current.y + 2, 0, 100 - current.h)
  }
  blocks.value.push(copy)
  selectedId.value = copy.id
}

const moveLayer = (delta: number) => {
  const index = blocks.value.findIndex(block => block.id === selectedId.value)
  if (index < 0) return
  const target = index + delta
  if (target < 0 || target >= blocks.value.length) return
  const [item] = blocks.value.splice(index, 1)
  if (item) blocks.value.splice(target, 0, item)
}

const onKeydown = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId.value) {
    event.preventDefault()
    removeSelected()
  }
}

const onAccentChange = () => {
  const old = previousAccent.value
  const next = form.accent
  blocks.value.forEach((block) => {
    if (block.color === old) block.color = next
    if (block.background === old) block.background = next
  })
  previousAccent.value = next
}

const onSoftChange = () => {
  const old = previousSoft.value
  const next = form.soft
  blocks.value.forEach((block) => {
    if (block.background === old) block.background = next
  })
  previousSoft.value = next
}

const setBaseLayout = (value: string) => {
  form.baseLayout = value as CvTemplateLayout
}

const setCategory = (value: string) => {
  form.category = value === 'ats' ? 'ats' : 'design'
}

const setAlign = (value: string) => {
  if (!selected.value) return
  selected.value.align = value === 'center' || value === 'right' ? value : 'left'
}

const setWeight = (value: string) => {
  if (!selected.value) return
  selected.value.weight = value === 'semibold' || value === 'bold' ? value : 'normal'
}

const blockStyle = (block: CanvasBlock) => ({
  left: `${block.x}%`,
  top: `${block.y}%`,
  width: `${block.w}%`,
  height: `${block.h}%`,
  background: block.background || 'transparent',
  textAlign: block.align ?? 'left'
})

const formatDate = (value?: string) => {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <div class="space-y-8">
    <section class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <UBadge
          color="primary"
          variant="subtle"
          size="sm"
          class="rounded-full"
        >
          Creator studio
        </UBadge>
        <h1 class="font-display mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Rancang template CV
        </h1>
        <p class="mt-2 max-w-2xl text-base leading-7 text-ink-muted">
          Susun blok dengan drag and drop di kanvas A4. Template yang dipublikasikan bisa dipakai semua pengguna.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <UButton
          color="neutral"
          variant="outline"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-file-plus-2"
          @click="startNew"
        >
          Template baru
        </UButton>
        <UButton
          color="primary"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-save"
          :loading="saving"
          @click="save"
        >
          {{ form.id ? 'Simpan perubahan' : 'Simpan template' }}
        </UButton>
      </div>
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

    <div class="grid gap-6 xl:grid-cols-[250px_minmax(0,1fr)_290px]">
      <!-- Palette + saved templates -->
      <aside class="space-y-6">
        <UCard class="rounded-[14px] border border-outline shadow-soft">
          <template #header>
            <div>
              <p class="text-sm font-semibold text-ink">
                Blok template
              </p>
              <p class="mt-1 text-xs leading-5 text-ink-muted">
                Klik untuk menambah, atau seret ke kanvas.
              </p>
            </div>
          </template>

          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="meta in canvasBlockMeta"
              :key="meta.type"
              type="button"
              draggable="true"
              class="flex cursor-grab flex-col gap-1.5 rounded-xl border border-outline bg-paper p-3 text-left transition-colors hover:border-sky-300 hover:bg-sky-50/60 active:cursor-grabbing"
              :title="meta.hint"
              @click="addBlock(meta.type)"
              @dragstart="onPaletteDragStart($event, meta.type)"
            >
              <UIcon
                :name="meta.icon"
                class="size-4 text-sky-700"
              />
              <span class="text-xs font-semibold text-ink">{{ meta.label }}</span>
            </button>
          </div>
        </UCard>

        <UCard class="rounded-[14px] border border-outline shadow-soft">
          <template #header>
            <div class="flex items-center justify-between">
              <p class="text-sm font-semibold text-ink">
                Template tersimpan
              </p>
              <UBadge
                color="neutral"
                variant="subtle"
                size="xs"
                class="rounded-full"
              >
                {{ saved.length }}
              </UBadge>
            </div>
          </template>

          <div
            v-if="loading"
            class="space-y-2"
          >
            <div class="h-14 animate-pulse rounded-xl bg-surface" />
            <div class="h-14 animate-pulse rounded-xl bg-surface" />
          </div>

          <p
            v-else-if="!saved.length"
            class="text-sm leading-6 text-ink-muted"
          >
            Belum ada template. Simpan kanvas pertama Anda untuk melihatnya di sini.
          </p>

          <div
            v-else
            class="space-y-2"
          >
            <div
              v-for="template in saved"
              :key="template.id"
              class="flex items-start gap-2 rounded-xl border p-2 transition-colors"
              :class="form.id === template.id ? 'border-sky-300 bg-sky-50/60' : 'border-outline bg-paper'"
            >
              <button
                type="button"
                class="min-w-0 flex-1 text-left"
                @click="editTemplate(template)"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="size-2.5 shrink-0 rounded-full"
                    :style="{ background: template.accent }"
                  />
                  <span class="truncate text-sm font-semibold text-ink">{{ template.name }}</span>
                </div>
                <p class="mt-1 text-[11px] text-ink-subtle">
                  {{ template.layout }} · {{ formatDate(template.updatedAt) }}
                  <span v-if="template.isPublished === false"> · draf</span>
                </p>
              </button>
              <button
                type="button"
                class="rounded-lg p-1 text-ink-subtle hover:bg-coral-soft hover:text-coral"
                title="Hapus template"
                @click="removeTemplate(template)"
              >
                <UIcon
                  name="i-lucide-trash-2"
                  class="size-4"
                />
              </button>
            </div>
          </div>
        </UCard>
      </aside>

      <!-- Canvas -->
      <section class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-ink">
              Kanvas A4
            </p>
            <p class="text-xs text-ink-subtle">
              {{ blocks.length }} blok · klik blok untuk mengatur
            </p>
          </div>
          <div class="flex items-center gap-2">
            <UBadge
              color="neutral"
              variant="subtle"
              size="xs"
              class="rounded-full"
            >
              {{ form.name }}
            </UBadge>
            <UBadge
              :color="form.isPublished ? 'success' : 'warning'"
              variant="subtle"
              size="xs"
              class="rounded-full"
            >
              {{ form.isPublished ? 'Publik' : 'Draf' }}
            </UBadge>
          </div>
        </div>

        <div class="rounded-[18px] border border-outline bg-surface/70 p-3 sm:p-6">
          <div
            ref="canvasRef"
            class="cv-paper relative mx-auto aspect-[1/1.414] w-full max-w-[620px] touch-none overflow-hidden rounded-lg border border-outline bg-white shadow-lift select-none"
            style="container-type: inline-size"
            @dragover.prevent
            @drop.prevent="onCanvasDrop"
          >
            <div
              v-for="(block, index) in blocks"
              :key="block.id"
              class="absolute cursor-move overflow-hidden"
              :style="{ ...blockStyle(block), zIndex: index + 1 }"
              @pointerdown="startDrag($event, block, 'move')"
            >
              <CanvasBlockContent
                v-if="block.type !== 'rect'"
                :block="block"
                :state="previewState"
                :template="previewTemplate"
              />

              <template v-if="selectedId === block.id">
                <div class="pointer-events-none absolute inset-0 ring-2 ring-sky-500 ring-inset" />
                <button
                  type="button"
                  class="absolute right-0 bottom-0 flex size-5 cursor-se-resize items-center justify-center rounded-tl-full bg-sky-600 text-white shadow"
                  title="Ubah ukuran"
                  @pointerdown.stop="startDrag($event, block, 'resize')"
                >
                  <UIcon
                    name="i-lucide-move-diagonal"
                    class="size-3"
                  />
                </button>
              </template>
            </div>

            <div
              v-if="!blocks.length"
              class="absolute inset-0 flex flex-col items-center justify-center gap-2 p-8 text-center"
            >
              <UIcon
                name="i-lucide-layout-template"
                class="size-10 text-sky-700"
              />
              <p class="font-display text-lg font-bold text-ink">
                Kanvas kosong
              </p>
              <p class="max-w-xs text-sm leading-6 text-ink-muted">
                Seret blok dari panel kiri ke kanvas, atau klik blok untuk menambahkannya.
              </p>
            </div>
          </div>
        </div>

        <p class="text-center text-xs leading-5 text-ink-subtle">
          Pratinjau memakai data biodata Anda. Unduhan PDF/DOCX/PNG memakai layout dasar yang dipilih agar tetap mudah dibaca mesin ATS.
        </p>
      </section>

      <!-- Inspector -->
      <aside class="space-y-6">
        <UCard class="rounded-[14px] border border-outline shadow-soft">
          <template #header>
            <p class="text-sm font-semibold text-ink">
              Setelan template
            </p>
          </template>

          <div class="space-y-4">
            <UFormField label="Nama template">
              <UInput
                v-model="form.name"
                size="md"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Deskripsi">
              <textarea
                v-model="form.description"
                rows="2"
                class="w-full rounded-lg border border-outline bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-sky-400"
              />
            </UFormField>

            <UFormField label="Warna aksen">
              <div class="flex items-center gap-2">
                <input
                  v-model="form.accent"
                  type="color"
                  class="h-9 w-12 cursor-pointer rounded-lg border border-outline bg-paper p-1"
                  @input="onAccentChange"
                >
                <UInput
                  v-model="form.accent"
                  size="sm"
                  class="flex-1 font-mono"
                  @input="onAccentChange"
                />
              </div>
            </UFormField>

            <UFormField label="Warna lembut">
              <div class="flex items-center gap-2">
                <input
                  v-model="form.soft"
                  type="color"
                  class="h-9 w-12 cursor-pointer rounded-lg border border-outline bg-paper p-1"
                  @input="onSoftChange"
                >
                <UInput
                  v-model="form.soft"
                  size="sm"
                  class="flex-1 font-mono"
                  @input="onSoftChange"
                />
              </div>
            </UFormField>

            <UFormField label="Layout dasar untuk ekspor">
              <select
                :value="form.baseLayout"
                class="w-full rounded-lg border border-outline bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-sky-400"
                @change="setBaseLayout(($event.target as HTMLSelectElement).value)"
              >
                <option
                  v-for="option in layoutOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
            </UFormField>

            <UFormField label="Kategori">
              <select
                :value="form.category"
                class="w-full rounded-lg border border-outline bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-sky-400"
                @change="setCategory(($event.target as HTMLSelectElement).value)"
              >
                <option value="design">
                  Template desain
                </option>
                <option value="ats">
                  Ramah ATS
                </option>
              </select>
            </UFormField>

            <label class="flex items-center gap-3 rounded-xl bg-surface/70 p-3">
              <input
                v-model="form.isPublished"
                type="checkbox"
                class="size-4 accent-[#173D32]"
              >
              <span class="text-sm font-semibold text-ink">Publikasikan ke semua pengguna</span>
            </label>
          </div>
        </UCard>

        <UCard class="rounded-[14px] border border-outline shadow-soft">
          <template #header>
            <div class="flex items-center justify-between gap-2">
              <p class="text-sm font-semibold text-ink">
                Blok terpilih
              </p>
              <UBadge
                v-if="selectedMeta"
                color="neutral"
                variant="subtle"
                size="xs"
                class="rounded-full"
              >
                {{ selectedMeta.label }}
              </UBadge>
            </div>
          </template>

          <div
            v-if="!selected"
            class="text-sm leading-6 text-ink-muted"
          >
            Klik salah satu blok di kanvas untuk mengatur teks, warna, ukuran, dan posisinya.
          </div>

          <div
            v-else
            class="space-y-4"
          >
            <UFormField label="Label / judul bagian">
              <UInput
                v-model="selected.label"
                size="sm"
                class="w-full"
              />
            </UFormField>

            <UFormField
              v-if="selected.type === 'text'"
              label="Teks"
            >
              <textarea
                v-model="selected.text"
                rows="3"
                class="w-full rounded-lg border border-outline bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-sky-400"
              />
            </UFormField>

            <div class="grid grid-cols-2 gap-3">
              <UFormField label="Ukuran font">
                <input
                  v-model.number="selected.fontSize"
                  type="number"
                  min="5"
                  max="64"
                  step="0.5"
                  class="w-full rounded-lg border border-outline bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-sky-400"
                >
              </UFormField>

              <UFormField label="Perataan">
                <select
                  :value="selected.align"
                  class="w-full rounded-lg border border-outline bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-sky-400"
                  @change="setAlign(($event.target as HTMLSelectElement).value)"
                >
                  <option value="left">
                    Kiri
                  </option>
                  <option value="center">
                    Tengah
                  </option>
                  <option value="right">
                    Kanan
                  </option>
                </select>
              </UFormField>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <UFormField label="Warna teks">
                <input
                  v-model="selected.color"
                  type="color"
                  class="h-9 w-full cursor-pointer rounded-lg border border-outline bg-paper p-1"
                >
              </UFormField>

              <UFormField label="Ketebalan">
                <select
                  :value="selected.weight"
                  class="w-full rounded-lg border border-outline bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-sky-400"
                  @change="setWeight(($event.target as HTMLSelectElement).value)"
                >
                  <option value="normal">
                    Normal
                  </option>
                  <option value="semibold">
                    Semibold
                  </option>
                  <option value="bold">
                    Bold
                  </option>
                </select>
              </UFormField>
            </div>

            <UFormField label="Warna latar blok">
              <div class="flex items-center gap-2">
                <input
                  v-model="selected.background"
                  type="color"
                  class="h-9 w-12 cursor-pointer rounded-lg border border-outline bg-paper p-1"
                >
                <UButton
                  color="neutral"
                  variant="outline"
                  size="xs"
                  class="rounded-lg"
                  @click="selected.background = ''"
                >
                  Transparan
                </UButton>
              </div>
            </UFormField>

            <div class="grid grid-cols-2 gap-2">
              <UButton
                color="neutral"
                variant="outline"
                size="sm"
                class="rounded-xl"
                icon="i-lucide-copy"
                @click="duplicateSelected"
              >
                Duplikat
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                size="sm"
                class="rounded-xl"
                icon="i-lucide-trash-2"
                @click="removeSelected"
              >
                Hapus
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                size="sm"
                class="rounded-xl"
                icon="i-lucide-arrow-up"
                @click="moveLayer(-1)"
              >
                Naik
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                size="sm"
                class="rounded-xl"
                icon="i-lucide-arrow-down"
                @click="moveLayer(1)"
              >
                Turun
              </UButton>
            </div>
          </div>
        </UCard>

        <UCard class="rounded-[14px] border border-sky-200 bg-sky-50/60 shadow-soft">
          <p class="font-display text-base font-bold text-ink">
            Tips cepat
          </p>
          <ul class="mt-3 space-y-2 text-sm leading-6 text-ink-muted">
            <li class="flex gap-2">
              <UIcon
                name="i-lucide-mouse-pointer-click"
                class="mt-0.5 size-4 shrink-0 text-sky-700"
              />
              Seret blok untuk memindahkan, tarik sudut kanan bawah untuk mengubah ukuran.
            </li>
            <li class="flex gap-2">
              <UIcon
                name="i-lucide-keyboard"
                class="mt-0.5 size-4 shrink-0 text-sky-700"
              />
              Tekan Delete untuk menghapus blok yang sedang dipilih.
            </li>
            <li class="flex gap-2">
              <UIcon
                name="i-lucide-monitor-smartphone"
                class="mt-0.5 size-4 shrink-0 text-sky-700"
              />
              Ukuran font mengikuti lebar kanvas, jadi tetap proporsional di layar kecil.
            </li>
          </ul>
        </UCard>
      </aside>
    </div>
  </div>
</template>
