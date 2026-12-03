<script setup lang="ts">
import type {
  ApiEducation,
  ApiExperience,
  ApiProfile,
  ApiProject,
  ApiSkill,
  BiodataPayload
} from '~/types/api'

definePageMeta({ layout: 'dashboard' })

useSeoMeta({ title: 'Biodata — Karsa CV' })

type Draft = {
  profile: ApiProfile
  experiences: ApiExperience[]
  education: ApiEducation[]
  skills: ApiSkill[]
  projects: ApiProject[]
}

const emptyProfile = (): ApiProfile => ({
  userId: '',
  fullName: '',
  headline: '',
  summary: '',
  email: '',
  phone: '',
  location: '',
  website: '',
  linkedin: '',
  github: '',
  photoUrl: ''
})

const uid = () => typeof crypto !== 'undefined' && 'randomUUID' in crypto
  ? crypto.randomUUID()
  : `item-${Date.now()}-${Math.random().toString(36).slice(2)}`

const draft = ref<Draft>({
  profile: emptyProfile(),
  experiences: [],
  education: [],
  skills: [],
  projects: []
})

const { state, loading, refresh, patchState } = useCvState()
const { request } = useApi()
const hydrated = ref(false)
const saving = ref(false)
const notice = ref('')

const hydrate = () => {
  const current = state.value
  if (!current) return
  Object.assign(draft.value.profile, emptyProfile(), current.profile ?? {})
  draft.value.experiences = current.experiences.map(item => ({ ...item }))
  draft.value.education = current.education.map(item => ({ ...item }))
  draft.value.skills = current.skills.map(item => ({ ...item }))
  draft.value.projects = current.projects.map(item => ({ ...item }))
  hydrated.value = true
}

onMounted(async () => {
  if (!state.value) await refresh()
  hydrate()
})

watch(state, (value) => {
  if (value && !hydrated.value) hydrate()
})

const addExperience = () => {
  draft.value.experiences.push({
    id: uid(),
    role: '',
    company: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
    sortOrder: draft.value.experiences.length
  })
}

const addEducation = () => {
  draft.value.education.push({
    id: uid(),
    school: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    description: '',
    sortOrder: draft.value.education.length
  })
}

const addSkill = () => {
  draft.value.skills.push({
    id: uid(),
    name: '',
    level: '',
    sortOrder: draft.value.skills.length
  })
}

const addProject = () => {
  draft.value.projects.push({
    id: uid(),
    name: '',
    role: '',
    link: '',
    description: '',
    sortOrder: draft.value.projects.length
  })
}

const remove = <T extends { id: string }>(list: T[], id: string) => {
  const index = list.findIndex(item => item.id === id)
  if (index >= 0) list.splice(index, 1)
}

const save = async () => {
  saving.value = true
  notice.value = ''
  try {
    const payload: BiodataPayload = {
      profile: { ...draft.value.profile },
      experiences: draft.value.experiences.map((item, index) => ({ ...item, sortOrder: index })),
      education: draft.value.education.map((item, index) => ({ ...item, sortOrder: index })),
      skills: draft.value.skills.map((item, index) => ({ ...item, sortOrder: index })),
      projects: draft.value.projects.map((item, index) => ({ ...item, sortOrder: index }))
    }
    const next = await request<NonNullable<typeof state.value>>('/api/biodata', {
      method: 'PUT',
      body: payload
    })
    patchState(next)
    notice.value = 'Biodata tersimpan. CV dan pratinjau sudah diperbarui.'
  } catch (error) {
    notice.value = error instanceof Error ? error.message : 'Gagal menyimpan biodata.'
  } finally {
    saving.value = false
  }
}

const discard = () => {
  hydrate()
  notice.value = 'Perubahan yang belum disimpan dibatalkan.'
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
          Satu data, semua template
        </UBadge>
        <h1 class="font-display mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Biodata Anda
        </h1>
        <p class="mt-2 max-w-3xl text-base leading-7 text-ink-muted">
          Isi informasi yang ingin muncul di CV. Tulis satu pencapaian per baris agar mudah dibaca dan tetap ramah ATS.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <UButton
          color="neutral"
          variant="outline"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-rotate-ccw"
          @click="discard"
        >
          Batalkan
        </UButton>
        <UButton
          color="primary"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-save"
          :loading="saving"
          @click="save"
        >
          Simpan biodata
        </UButton>
      </div>
    </section>

    <UAlert
      v-if="notice"
      :color="notice.startsWith('Biodata tersimpan') ? 'success' : 'primary'"
      variant="subtle"
      :description="notice"
      class="rounded-2xl"
    />

    <UAlert
      v-if="loading && !state"
      color="primary"
      variant="subtle"
      title="Memuat biodata..."
      description="Mengambil data yang tersimpan dari database lokal."
      class="rounded-2xl"
    />

    <form
      class="space-y-6"
      @submit.prevent="save"
    >
      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <div class="flex items-start gap-3">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
              <UIcon
                name="i-lucide-user-round"
                class="size-5"
              />
            </span>
            <div>
              <h2 class="font-display text-xl font-bold text-ink">
                Data diri
              </h2>
              <p class="mt-1 text-sm leading-6 text-ink-muted">
                Nama, headline, kontak, dan ringkasan singkat tentang Anda.
              </p>
            </div>
          </div>
        </template>

        <div class="grid gap-5 md:grid-cols-2">
          <UFormField label="Nama lengkap">
            <UInput
              v-model="draft.profile.fullName"
              size="lg"
              placeholder="Maya Putri"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Headline">
            <UInput
              v-model="draft.profile.headline"
              size="lg"
              placeholder="Frontend Engineer"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Email">
            <UInput
              v-model="draft.profile.email"
              size="lg"
              type="email"
              placeholder="maya@contoh.com"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Telepon">
            <UInput
              v-model="draft.profile.phone"
              size="lg"
              placeholder="+62 812 3456 7890"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Lokasi">
            <UInput
              v-model="draft.profile.location"
              size="lg"
              placeholder="Bandung, Indonesia"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Website">
            <UInput
              v-model="draft.profile.website"
              size="lg"
              placeholder="https://maya.dev"
              class="w-full"
            />
          </UFormField>
          <UFormField label="LinkedIn">
            <UInput
              v-model="draft.profile.linkedin"
              size="lg"
              placeholder="https://linkedin.com/in/maya"
              class="w-full"
            />
          </UFormField>
          <UFormField label="GitHub">
            <UInput
              v-model="draft.profile.github"
              size="lg"
              placeholder="https://github.com/maya"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Ringkasan profil"
            hint="Satu gagasan per baris"
            class="md:col-span-2"
          >
            <UTextarea
              v-model="draft.profile.summary"
              :rows="5"
              placeholder="Frontend engineer dengan pengalaman membangun produk yang mudah diakses."
              class="w-full"
            />
          </UFormField>
        </div>
      </UCard>

      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-start gap-3">
              <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-leaf-soft text-leaf-deep">
                <UIcon
                  name="i-lucide-briefcase-business"
                  class="size-5"
                />
              </span>
              <div>
                <h2 class="font-display text-xl font-bold text-ink">
                  Pengalaman kerja
                </h2>
                <p class="mt-1 text-sm leading-6 text-ink-muted">
                  Utamakan pencapaian, bukan hanya daftar tugas.
                </p>
              </div>
            </div>
            <UButton
              color="primary"
              variant="subtle"
              icon="i-lucide-plus"
              class="h-11 rounded-2xl"
              @click="addExperience"
            >
              Tambah pengalaman
            </UButton>
          </div>
        </template>

        <div
          v-if="!draft.experiences.length"
          class="rounded-2xl border border-dashed border-outline bg-surface/50 px-6 py-10 text-center"
        >
          <p class="text-base font-semibold text-ink">
            Belum ada pengalaman.
          </p>
          <p class="mt-1 text-sm text-ink-muted">
            Tambahkan peran pertama Anda.
          </p>
        </div>

        <div class="space-y-5">
          <div
            v-for="(item, index) in draft.experiences"
            :key="item.id"
            class="rounded-2xl border border-outline bg-paper p-5"
          >
            <div class="mb-4 flex items-center justify-between">
              <p class="text-sm font-bold text-ink">
                Pengalaman {{ index + 1 }}
              </p>
              <UButton
                color="error"
                variant="ghost"
                size="sm"
                icon="i-lucide-trash-2"
                @click="remove(draft.experiences, item.id)"
              >
                Hapus
              </UButton>
            </div>
            <div class="grid gap-4 md:grid-cols-2">
              <UFormField label="Posisi">
                <UInput
                  v-model="item.role"
                  size="lg"
                  placeholder="Senior Frontend Engineer"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Perusahaan">
                <UInput
                  v-model="item.company"
                  size="lg"
                  placeholder="Skylearn"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Lokasi">
                <UInput
                  v-model="item.location"
                  size="lg"
                  placeholder="Remote"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Mulai">
                <UInput
                  v-model="item.startDate"
                  size="lg"
                  placeholder="2023"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Selesai">
                <UInput
                  v-model="item.endDate"
                  size="lg"
                  placeholder="2025"
                  class="w-full"
                  :disabled="item.current"
                />
              </UFormField>
              <div class="flex items-end pb-3">
                <UCheckbox
                  v-model="item.current"
                  label="Masih bekerja di sini"
                />
              </div>
              <UFormField
                label="Pencapaian"
                hint="Satu baris per poin"
                class="md:col-span-2"
              >
                <UTextarea
                  v-model="item.description"
                  :rows="4"
                  placeholder="Membangun design system untuk empat tim produk.\nMenurunkan waktu pemuatan halaman sebesar 30%."
                  class="w-full"
                />
              </UFormField>
            </div>
          </div>
        </div>
      </UCard>

      <div class="grid gap-6 lg:grid-cols-2">
        <UCard class="rounded-[14px] border border-outline shadow-soft">
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-start gap-3">
                <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                  <UIcon
                    name="i-lucide-graduation-cap"
                    class="size-5"
                  />
                </span>
                <div>
                  <h2 class="font-display text-xl font-bold text-ink">
                    Pendidikan
                  </h2>
                  <p class="mt-1 text-sm text-ink-muted">
                    Riwayat pendidikan terakhir dan relevan.
                  </p>
                </div>
              </div>
              <UButton
                color="primary"
                variant="subtle"
                icon="i-lucide-plus"
                class="h-11 rounded-2xl"
                @click="addEducation"
              >
                Tambah
              </UButton>
            </div>
          </template>

          <div
            v-if="!draft.education.length"
            class="rounded-2xl border border-dashed border-outline bg-surface/50 px-5 py-8 text-center text-sm text-ink-muted"
          >
            Belum ada riwayat pendidikan.
          </div>

          <div class="space-y-4">
            <div
              v-for="(item, index) in draft.education"
              :key="item.id"
              class="rounded-2xl border border-outline p-4"
            >
              <div class="mb-3 flex items-center justify-between">
                <p class="text-sm font-bold text-ink">
                  Pendidikan {{ index + 1 }}
                </p>
                <UButton
                  color="error"
                  variant="ghost"
                  size="sm"
                  icon="i-lucide-trash-2"
                  @click="remove(draft.education, item.id)"
                />
              </div>
              <div class="grid gap-3 sm:grid-cols-2">
                <UFormField
                  label="Sekolah / kampus"
                  class="sm:col-span-2"
                >
                  <UInput
                    v-model="item.school"
                    size="lg"
                    placeholder="Institut Teknologi Bandung"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Gelar">
                  <UInput
                    v-model="item.degree"
                    size="lg"
                    placeholder="S.T."
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Bidang">
                  <UInput
                    v-model="item.field"
                    size="lg"
                    placeholder="Informatika"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Mulai">
                  <UInput
                    v-model="item.startDate"
                    size="lg"
                    placeholder="2016"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Selesai">
                  <UInput
                    v-model="item.endDate"
                    size="lg"
                    placeholder="2020"
                    class="w-full"
                  />
                </UFormField>
                <UFormField
                  label="Catatan"
                  class="sm:col-span-2"
                >
                  <UTextarea
                    v-model="item.description"
                    :rows="3"
                    placeholder="Fokus pada interaksi manusia dan komputer."
                    class="w-full"
                  />
                </UFormField>
              </div>
            </div>
          </div>
        </UCard>

        <UCard class="rounded-[14px] border border-outline shadow-soft">
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-start gap-3">
                <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sun-soft text-sun-deep">
                  <UIcon
                    name="i-lucide-folder-kanban"
                    class="size-5"
                  />
                </span>
                <div>
                  <h2 class="font-display text-xl font-bold text-ink">
                    Proyek
                  </h2>
                  <p class="mt-1 text-sm text-ink-muted">
                    Karya yang menunjukkan cara Anda bekerja.
                  </p>
                </div>
              </div>
              <UButton
                color="primary"
                variant="subtle"
                icon="i-lucide-plus"
                class="h-11 rounded-2xl"
                @click="addProject"
              >
                Tambah
              </UButton>
            </div>
          </template>

          <div
            v-if="!draft.projects.length"
            class="rounded-2xl border border-dashed border-outline bg-surface/50 px-5 py-8 text-center text-sm text-ink-muted"
          >
            Belum ada proyek.
          </div>

          <div class="space-y-4">
            <div
              v-for="(project, projectIndex) in draft.projects"
              :key="project.id"
              class="rounded-2xl border border-outline p-4"
            >
              <div class="mb-3 flex items-center justify-between">
                <p class="text-sm font-bold text-ink">
                  Proyek {{ projectIndex + 1 }}
                </p>
                <UButton
                  color="error"
                  variant="ghost"
                  size="sm"
                  icon="i-lucide-trash-2"
                  @click="remove(draft.projects, project.id)"
                />
              </div>
              <div class="grid gap-3 sm:grid-cols-2">
                <UFormField label="Nama proyek">
                  <UInput
                    v-model="project.name"
                    size="lg"
                    placeholder="Open CV"
                    class="w-full"
                  />
                </UFormField>
                <UFormField label="Peran">
                  <UInput
                    v-model="project.role"
                    size="lg"
                    placeholder="Maintainer"
                    class="w-full"
                  />
                </UFormField>
                <UFormField
                  label="Tautan"
                  class="sm:col-span-2"
                >
                  <input
                    v-model="project.link"
                    type="url"
                    placeholder="https://github.com/nama-proyek"
                    class="h-12 w-full rounded-xl border border-outline bg-paper px-3 text-base text-ink outline-none focus:border-sky-400"
                  >
                </UFormField>
                <UFormField
                  label="Deskripsi"
                  class="sm:col-span-2"
                >
                  <textarea
                    v-model="project.description"
                    rows="3"
                    placeholder="CV builder open source dengan ekspor ramah ATS."
                    class="w-full rounded-xl border border-outline bg-paper px-3 py-2 text-base text-ink outline-none focus:border-sky-400"
                  />
                </UFormField>
              </div>
            </div>
          </div>
        </UCard>
      </div>

      <UCard class="rounded-[14px] border border-outline shadow-soft">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-start gap-3">
              <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-berry-soft text-berry">
                <UIcon
                  name="i-lucide-sparkles"
                  class="size-5"
                />
              </span>
              <div>
                <h2 class="font-display text-xl font-bold text-ink">
                  Keahlian
                </h2>
                <p class="mt-1 text-sm text-ink-muted">
                  Gunakan kata kunci yang sesuai dengan posisi yang dilamar.
                </p>
              </div>
            </div>
            <UButton
              color="primary"
              variant="subtle"
              icon="i-lucide-plus"
              class="h-11 rounded-2xl"
              @click="addSkill"
            >
              Tambah keahlian
            </UButton>
          </div>
        </template>

        <div
          v-if="!draft.skills.length"
          class="rounded-2xl border border-dashed border-outline bg-surface/50 px-5 py-8 text-center text-sm text-ink-muted"
        >
          Belum ada keahlian.
        </div>

        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="(item, index) in draft.skills"
            :key="item.id"
            class="rounded-2xl border border-outline p-4"
          >
            <div class="mb-2 flex items-center justify-between">
              <p class="text-sm font-bold text-ink">
                Keahlian {{ index + 1 }}
              </p>
              <UButton
                color="error"
                variant="ghost"
                size="sm"
                icon="i-lucide-trash-2"
                @click="remove(draft.skills, item.id)"
              />
            </div>
            <div class="space-y-3">
              <UFormField label="Nama">
                <UInput
                  v-model="item.name"
                  size="lg"
                  placeholder="TypeScript"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="Tingkat">
                <UInput
                  v-model="item.level"
                  size="lg"
                  placeholder="Mahir"
                  class="w-full"
                />
              </UFormField>
            </div>
          </div>
        </div>
      </UCard>

      <div class="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-outline bg-paper/95 p-4 shadow-lift backdrop-blur">
        <p class="text-sm text-ink-muted">
          Perubahan belum tersimpan sampai Anda menekan tombol simpan.
        </p>
        <UButton
          color="primary"
          size="lg"
          class="h-12 rounded-2xl"
          icon="i-lucide-save"
          :loading="saving"
          type="submit"
        >
          Simpan biodata
        </UButton>
      </div>
    </form>
  </div>
</template>
