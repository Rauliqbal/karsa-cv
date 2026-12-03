<script setup lang="ts">
import type { ApiState } from '~/types/api'
import type { CanvasBlock, CvTemplate } from '~/utils/templates'

const props = defineProps<{
  state: ApiState | null
  template: CvTemplate
}>()

const blocks = computed(() => props.template.canvas ?? [])

function resolveColor(value: string | undefined) {
  if (!value) return 'transparent'
  if (value === 'accent') return props.template.accent
  if (value === 'soft') return props.template.soft
  return value
}

function boxStyle(block: CanvasBlock) {
  return {
    left: `${block.x}%`,
    top: `${block.y}%`,
    width: `${block.w}%`,
    height: `${block.h}%`,
    background: resolveColor(block.background),
    textAlign: block.align ?? 'left'
  }
}
</script>

<template>
  <article
    class="cv-paper relative mx-auto aspect-[1/1.414] w-full overflow-hidden rounded-2xl border border-outline bg-white shadow-soft"
    :style="{ maxWidth: '620px', containerType: 'inline-size' }"
    aria-label="Pratinjau template CV"
  >
    <div
      v-for="(block, index) in blocks"
      :key="block.id"
      class="absolute overflow-hidden"
      :style="{ ...boxStyle(block), zIndex: index + 1 }"
    >
      <CanvasBlockContent
        v-if="block.type !== 'rect'"
        :block="block"
        :state="state"
        :template="template"
      />
    </div>

    <div
      v-if="!blocks.length"
      class="flex h-full items-center justify-center p-8 text-center text-sm text-ink-subtle"
    >
      Kanvas masih kosong. Tambahkan blok dari panel kiri.
    </div>
  </article>
</template>
