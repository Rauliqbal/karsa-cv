<script setup lang="ts">
import type { ApiState } from '~/types/api'
import type { CanvasBlock, CvTemplate } from '~/utils/templates'

const props = defineProps<{
  block: CanvasBlock
  state: ApiState | null
  template: CvTemplate
}>()

const clean = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const splitLines = (value: string) => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)

const profile = computed(() => props.state?.profile ?? null)
const user = computed(() => props.state?.user ?? null)
const accent = computed(() => props.template.accent)
const headingColor = computed(() => props.block.color || accent.value)

const name = computed(() => clean(profile.value?.fullName) || clean(user.value?.fullName) || 'Nama Anda')
const headline = computed(() => clean(profile.value?.headline) || 'Professional CV')
const contactLines = computed(() => [
  clean(profile.value?.email) || clean(user.value?.email),
  clean(profile.value?.phone),
  clean(profile.value?.location),
  clean(profile.value?.website),
  clean(profile.value?.linkedin),
  clean(profile.value?.github)
].filter(Boolean))
const summaryLines = computed(() => splitLines(clean(profile.value?.summary)))
const experiences = computed(() => props.state?.experiences ?? [])
const education = computed(() => props.state?.education ?? [])
const projects = computed(() => props.state?.projects ?? [])
const skills = computed(() => (props.state?.skills ?? [])
  .map(item => ({ name: clean(item.name), level: clean(item.level) }))
  .filter(item => item.name))

const isSection = computed(() => ['summary', 'experience', 'education', 'projects', 'skills'].includes(props.block.type))

const rootStyle = computed(() => ({
  fontSize: `${((props.block.fontSize ?? 10) / 6.2).toFixed(3)}cqw`,
  color: headingColor.value,
  textAlign: props.block.align ?? 'left',
  fontWeight: props.block.weight === 'bold' ? 700 : props.block.weight === 'semibold' ? 600 : 400,
  lineHeight: 1.35
}))

const sectionLabel = computed(() => {
  const fallback: Record<string, string> = {
    summary: 'PROFIL',
    experience: 'PENGALAMAN',
    education: 'PENDIDIKAN',
    projects: 'PROYEK',
    skills: 'KEAHLIAN'
  }
  return props.block.label || fallback[props.block.type] || ''
})
</script>

<template>
  <div
    class="h-full w-full overflow-hidden break-words"
    :style="rootStyle"
  >
    <p v-if="block.type === 'name'">
      {{ name }}
    </p>

    <p
      v-else-if="block.type === 'headline'"
      class="opacity-95"
    >
      {{ headline }}
    </p>

    <p
      v-else-if="block.type === 'contact'"
      class="opacity-90"
    >
      {{ contactLines.join('  ·  ') }}
    </p>

    <template v-else-if="isSection">
      <p
        class="tracking-wide"
        :style="{ color: headingColor }"
      >
        {{ sectionLabel }}
      </p>
      <div
        class="mt-[0.4em] mb-[0.5em] h-px w-full opacity-80"
        :style="{ background: headingColor }"
      />

      <template v-if="block.type === 'summary'">
        <p
          v-for="(line, index) in summaryLines"
          :key="index"
          class="mb-[0.3em] text-[#46504B]"
          :style="{ fontSize: '0.86em' }"
        >
          {{ line }}
        </p>
        <p
          v-if="!summaryLines.length"
          class="text-[#68716C] italic"
          :style="{ fontSize: '0.82em' }"
        >
          Ringkasan profil akan tampil di sini.
        </p>
      </template>

      <template v-else-if="block.type === 'experience'">
        <div
          v-for="item in experiences"
          :key="item.id"
          class="mb-[0.55em]"
        >
          <div class="flex items-baseline justify-between gap-2">
            <p class="font-semibold text-ink">
              {{ item.role || 'Peran' }}
            </p>
            <p
              v-if="item.startDate || item.current || item.endDate"
              class="shrink-0 text-[#68716C]"
              :style="{ fontSize: '0.74em' }"
            >
              {{ [item.startDate, item.current ? 'Sekarang' : item.endDate].filter(Boolean).join(' – ') }}
            </p>
          </div>
          <p
            v-if="item.company || item.location"
            :style="{ color: accent, fontSize: '0.8em' }"
          >
            {{ [item.company, item.location].filter(Boolean).join(' · ') }}
          </p>
          <p
            v-for="(line, index) in splitLines(item.description)"
            :key="index"
            class="mt-[0.15em] text-[#46504B]"
            :style="{ fontSize: '0.78em' }"
          >
            • {{ line }}
          </p>
        </div>
        <p
          v-if="!experiences.length"
          class="text-[#68716C] italic"
          :style="{ fontSize: '0.8em' }"
        >
          Tambahkan pengalaman di biodata.
        </p>
      </template>

      <template v-else-if="block.type === 'education'">
        <div
          v-for="item in education"
          :key="item.id"
          class="mb-[0.5em]"
        >
          <p class="font-semibold text-ink">
            {{ [item.degree, item.field].filter(Boolean).join(' · ') || item.school }}
          </p>
          <p
            class="text-[#46504B]"
            :style="{ fontSize: '0.8em' }"
          >
            {{ item.school }}
            <span v-if="item.startDate || item.endDate">
              · {{ [item.startDate, item.endDate].filter(Boolean).join(' – ') }}
            </span>
          </p>
        </div>
        <p
          v-if="!education.length"
          class="text-[#68716C] italic"
          :style="{ fontSize: '0.8em' }"
        >
          Tambahkan pendidikan di biodata.
        </p>
      </template>

      <template v-else-if="block.type === 'projects'">
        <div
          v-for="item in projects"
          :key="item.id"
          class="mb-[0.5em]"
        >
          <p class="font-semibold text-ink">
            {{ item.name || 'Proyek' }}
            <span
              v-if="item.role"
              class="font-normal text-[#46504B]"
            >· {{ item.role }}</span>
          </p>
          <p
            v-for="(line, index) in splitLines(item.description)"
            :key="index"
            class="mt-[0.1em] text-[#46504B]"
            :style="{ fontSize: '0.78em' }"
          >
            • {{ line }}
          </p>
        </div>
        <p
          v-if="!projects.length"
          class="text-[#68716C] italic"
          :style="{ fontSize: '0.8em' }"
        >
          Tambahkan proyek di biodata.
        </p>
      </template>

      <template v-else-if="block.type === 'skills'">
        <p
          v-for="(skill, index) in skills"
          :key="index"
          class="mb-[0.2em] text-[#46504B]"
          :style="{ fontSize: '0.82em' }"
        >
          {{ skill.name }}<span v-if="skill.level"> · {{ skill.level }}</span>
        </p>
        <p
          v-if="!skills.length"
          class="text-[#68716C] italic"
          :style="{ fontSize: '0.8em' }"
        >
          Tambahkan keahlian di biodata.
        </p>
      </template>
    </template>

    <p
      v-else-if="block.type === 'text'"
      class="whitespace-pre-line"
    >
      {{ block.text || block.label }}
    </p>

    <div
      v-else-if="block.type === 'divider'"
      class="flex h-full items-center"
    >
      <div
        class="h-px w-full"
        :style="{ background: headingColor }"
      />
    </div>
  </div>
</template>
