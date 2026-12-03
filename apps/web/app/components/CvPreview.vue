<script setup lang="ts">
import type { ApiState } from '~/types/api'
import type { CvTemplate } from '~/utils/templates'

const props = defineProps<{
  state: ApiState
  template: CvTemplate
}>()

const clean = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const splitLines = (value: string) => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)

const name = computed(() => clean(props.state.profile?.fullName) || clean(props.state.user?.fullName) || 'Nama Anda')
const headline = computed(() => clean(props.state.profile?.headline) || 'Professional CV')
const summary = computed(() => splitLines(clean(props.state.profile?.summary)))

const contact = computed(() => [
  clean(props.state.profile?.email) || clean(props.state.user?.email),
  clean(props.state.profile?.phone),
  clean(props.state.profile?.location),
  clean(props.state.profile?.website),
  clean(props.state.profile?.linkedin),
  clean(props.state.profile?.github)
].filter(Boolean))

const skills = computed(() => props.state.skills
  .map(item => ({ name: clean(item.name), level: clean(item.level) }))
  .filter(item => item.name))

const sidebar = computed(() => props.template.layout === 'sidebar')
const header = computed(() => props.template.layout === 'header')
const compact = computed(() => props.template.layout === 'compact')
</script>

<template>
  <CvCanvasPreview
    v-if="template.canvas?.length"
    :state="state"
    :template="template"
  />

  <article
    v-else
    class="font-resume cv-paper relative mx-auto aspect-[1/1.414] w-full overflow-hidden rounded-2xl border border-outline bg-white shadow-soft"
    :style="{ maxWidth: '620px' }"
    aria-label="Pratinjau CV"
  >
    <div
      v-if="sidebar"
      class="absolute inset-y-0 left-0 w-[32%]"
      :style="{ background: template.soft }"
    >
      <div
        class="absolute inset-y-0 right-0 w-[3px]"
        :style="{ background: template.accent }"
      />
    </div>

    <div
      v-if="header"
      class="absolute inset-x-0 top-0 h-[15%]"
      :style="{ background: template.accent }"
    />

    <div
      class="relative flex h-full"
      :class="header ? 'flex-col pt-[15%]' : ''"
    >
      <aside
        v-if="sidebar"
        class="relative flex w-[32%] shrink-0 flex-col px-5 pt-7 text-[8px] leading-4 text-ink-muted"
      >
        <p class="text-[15px] leading-5 font-bold break-words text-ink">
          {{ name }}
        </p>
        <p
          class="mt-1 font-semibold"
          :style="{ color: template.accent }"
        >
          {{ headline }}
        </p>

        <div class="mt-5 space-y-1.5 break-words">
          <p
            v-for="item in contact"
            :key="item"
          >
            {{ item }}
          </p>
        </div>

        <template v-if="skills.length">
          <p
            class="mt-6 text-[8px] font-bold tracking-wide"
            :style="{ color: template.accent }"
          >
            KEAHLIAN
          </p>
          <p
            v-for="(skill, skillIndex) in skills"
            :key="skillIndex"
            class="mt-1 break-words"
          >
            {{ skill.name }}<span v-if="skill.level"> · {{ skill.level }}</span>
          </p>
        </template>
      </aside>

      <div
        class="flex min-w-0 flex-1 flex-col px-7 pt-7 pb-6"
        :class="sidebar ? '' : 'w-full'"
      >
        <header
          v-if="!sidebar"
          :class="header ? 'absolute inset-x-0 top-0 px-7 pt-5 text-white' : ''"
        >
          <p
            class="text-[19px] leading-6 font-bold"
            :class="header ? 'text-white' : 'text-ink'"
          >
            {{ name }}
          </p>
          <p
            class="mt-0.5 text-[9px] font-semibold"
            :style="header ? { color: '#FFFFFF' } : { color: template.accent }"
          >
            {{ headline }}
          </p>
          <p
            v-if="!header"
            class="mt-2 text-[7px] leading-3 text-ink-muted"
          >
            {{ contact.join('  |  ') }}
          </p>
        </header>

        <div
          class="mt-0 flex-1 space-y-3"
          :class="header ? 'mt-3' : sidebar ? 'mt-0' : compact ? 'mt-3' : 'mt-5'"
        >
          <section
            v-if="summary.length"
            key="summary"
          >
            <p
              class="text-[8px] font-bold tracking-wide"
              :style="{ color: template.accent }"
            >
              PROFIL
            </p>
            <div
              class="mt-1 h-px w-full"
              :style="{ background: template.accent }"
            />
            <p
              v-for="(line, index) in summary"
              :key="index"
              class="mt-1.5 text-[7.5px] leading-3 text-ink-muted"
            >
              {{ line }}
            </p>
          </section>

          <section
            v-if="state.experiences.length"
            key="experience"
          >
            <p
              class="text-[8px] font-bold tracking-wide"
              :style="{ color: template.accent }"
            >
              PENGALAMAN
            </p>
            <div
              class="mt-1 h-px w-full"
              :style="{ background: template.accent }"
            />
            <div
              v-for="item in state.experiences"
              :key="item.id"
              class="mt-2"
            >
              <div class="flex items-baseline justify-between gap-2">
                <p class="text-[8px] font-bold text-ink">
                  {{ item.role || 'Peran' }}
                </p>
                <p
                  v-if="item.startDate || item.current || item.endDate"
                  class="shrink-0 text-[6.5px] text-ink-subtle"
                >
                  {{ [item.startDate, item.current ? 'Sekarang' : item.endDate].filter(Boolean).join(' – ') }}
                </p>
              </div>
              <p
                class="text-[7px]"
                :style="{ color: template.accent }"
              >
                {{ [item.company, item.location].filter(Boolean).join(' · ') }}
              </p>
              <p
                v-for="(line, index) in splitLines(item.description)"
                :key="index"
                class="mt-0.5 text-[7px] leading-3 text-ink-muted"
              >
                • {{ line }}
              </p>
            </div>
          </section>

          <section
            v-if="state.education.length"
            key="education"
          >
            <p
              class="text-[8px] font-bold tracking-wide"
              :style="{ color: template.accent }"
            >
              PENDIDIKAN
            </p>
            <div
              class="mt-1 h-px w-full"
              :style="{ background: template.accent }"
            />
            <div
              v-for="item in state.education"
              :key="item.id"
              class="mt-2"
            >
              <p class="text-[8px] font-bold text-ink">
                {{ [item.degree, item.field].filter(Boolean).join(' · ') || item.school }}
              </p>
              <p class="text-[7px] text-ink-muted">
                {{ item.school }}
                <span v-if="item.startDate || item.endDate">
                  · {{ [item.startDate, item.endDate].filter(Boolean).join(' – ') }}
                </span>
              </p>
            </div>
          </section>

          <section
            v-if="state.projects.length"
            key="projects"
          >
            <p
              class="text-[8px] font-bold tracking-wide"
              :style="{ color: template.accent }"
            >
              PROYEK
            </p>
            <div
              class="mt-1 h-px w-full"
              :style="{ background: template.accent }"
            />
            <div
              v-for="item in state.projects"
              :key="item.id"
              class="mt-2"
            >
              <p class="text-[8px] font-bold text-ink">
                {{ item.name }}
                <span
                  v-if="item.role"
                  class="font-normal text-ink-muted"
                >· {{ item.role }}</span>
              </p>
              <p
                v-for="(line, index) in splitLines(item.description)"
                :key="index"
                class="mt-0.5 text-[7px] leading-3 text-ink-muted"
              >
                • {{ line }}
              </p>
            </div>
          </section>

          <section
            v-if="skills.length && !sidebar"
            key="skills"
          >
            <p
              class="text-[8px] font-bold tracking-wide"
              :style="{ color: template.accent }"
            >
              KEAHLIAN
            </p>
            <div
              class="mt-1 h-px w-full"
              :style="{ background: template.accent }"
            />
            <p class="mt-1.5 text-[7px] leading-4 text-ink-muted">
              {{ skills.map(item => item.level ? `${item.name} (${item.level})` : item.name).join('  ·  ') }}
            </p>
          </section>
        </div>
      </div>
    </div>
  </article>
</template>
