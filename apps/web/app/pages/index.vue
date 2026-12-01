<script setup lang="ts">
useSeoMeta({
  title: 'Karsa CV — CV yang enak dibaca',
  description: 'Bangun CV dengan biodata lengkap, template ATS dan desain, lalu unduh DOCX, PNG, atau PDF.'
})

const features = [
  {
    icon: 'i-lucide-user-round-check',
    title: 'Biodata yang rapi',
    description: 'Satu halaman untuk data diri, pengalaman, pendidikan, keahlian, dan proyek. Isi sekali, pakai berulang.'
  },
  {
    icon: 'i-lucide-scan-search',
    title: 'Template ATS & desain',
    description: 'Enam template: tiga ramah ATS dan tiga dengan karakter visual yang tetap mudah dibaca.'
  },
  {
    icon: 'i-lucide-download',
    title: 'Unduh tiga format',
    description: 'Simpan sebagai DOCX untuk edit, PNG untuk berbagi, atau PDF untuk langsung dikirim.'
  },
  {
    icon: 'i-lucide-shield-check',
    title: 'Masuk dengan aman',
    description: 'Akun memakai Clerk: GitHub, username, atau password. Data CV Anda tersimpan di SQLite.'
  }
]

const steps = [
  { number: '01', title: 'Isi biodata', text: 'Ceritakan pengalaman dan keahlian Anda selengkap yang diperlukan.' },
  { number: '02', title: 'Pilih template', text: 'Pilih gaya ATS atau desain yang paling cocok dengan tujuan Anda.' },
  { number: '03', title: 'Unduh CV', text: 'Pilih DOCX, PNG, atau PDF. Kirim dengan percaya diri.' }
]
</script>

<template>
  <div>
    <AppHeader />

    <UMain>
      <UPageHero
        orientation="horizontal"
        title="CV yang jelas, hangat, dan siap dibaca."
        description="Karsa CV membantu Anda merapikan pengalaman kerja menjadi CV yang enak dilihat manusia dan mudah dipahami sistem ATS."
        :links="[
          {
            label: 'Buat CV sekarang',
            to: '/sign-up',
            trailingIcon: 'i-lucide-arrow-right',
            size: 'xl',
            class: 'rounded-2xl font-semibold'
          },
          {
            label: 'Lihat fitur',
            to: '#features',
            variant: 'outline',
            color: 'neutral',
            size: 'xl',
            class: 'rounded-2xl font-semibold'
          }
        ]"
      >
        <template #description>
          <p class="max-w-2xl text-lg leading-8 text-ink-muted sm:text-xl">
            Isi biodata sekali, pilih template yang cocok, lalu unduh CV dalam
            <span class="font-semibold text-sky-700">DOCX</span>,
            <span class="font-semibold text-sun-deep">PNG</span>, atau
            <span class="font-semibold text-leaf-deep">PDF</span>.
          </p>
        </template>

        <template #default>
          <div class="relative mx-auto w-full max-w-xl">
            <div class="absolute -top-6 -right-4 size-24 rounded-full bg-sun-soft/80 blur-2xl" />
            <div class="absolute -bottom-8 -left-6 size-32 rounded-full bg-sky-100/70 blur-2xl" />
            <div class="relative overflow-hidden rounded-[20px] border border-outline bg-white p-6 shadow-lift sm:p-8">
              <div class="flex items-center justify-between">
                <div class="space-y-2">
                  <div class="h-4 w-40 rounded-full bg-ink" />
                  <div class="h-3 w-28 rounded-full bg-sky-200" />
                </div>
                <UBadge
                  color="primary"
                  variant="subtle"
                  class="rounded-full"
                >
                  ATS ready
                </UBadge>
              </div>
              <div class="mt-7 space-y-6">
                <div
                  v-for="index in 3"
                  :key="index"
                  class="space-y-2"
                >
                  <div class="h-3 w-24 rounded-full bg-leaf-soft" />
                  <div class="h-2.5 w-full rounded-full bg-surface" />
                  <div class="h-2.5 w-4/5 rounded-full bg-surface" />
                </div>
              </div>
              <div class="mt-8 flex gap-2">
                <div class="size-9 rounded-full bg-sky-100" />
                <div class="size-9 rounded-full bg-sun-soft" />
                <div class="size-9 rounded-full bg-leaf-soft" />
              </div>
            </div>
          </div>
        </template>
      </UPageHero>

      <UPageSection
        id="features"
        title="Semua yang Anda butuhkan, tanpa kerumitan."
        description="Karsa CV menjaga bagian penting saja: data yang lengkap, template yang terbaca, dan hasil yang bisa langsung dipakai."
        :features="features"
      />

      <UPageSection
        id="templates"
        title="Pilih suara CV Anda."
        description="Tiga template ATS dan tiga template desain, semuanya memakai data biodata yang sama."
      >
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <UCard
            v-for="template in cvTemplates"
            :key="template.id"
            class="rounded-[14px] border-b-4 border-b-terracotta border-outline shadow-soft transition-transform duration-200 hover:-translate-y-1"
          >
            <div
              class="mb-4 h-28 rounded-2xl border border-outline/70 p-4"
              :style="{ background: template.soft }"
            >
              <div
                class="h-3 w-24 rounded-full"
                :style="{ background: template.accent }"
              />
              <div class="mt-3 grid grid-cols-3 gap-2">
                <div class="col-span-2 space-y-2">
                  <div class="h-2 rounded-full bg-white/80" />
                  <div class="h-2 w-4/5 rounded-full bg-white/80" />
                  <div class="h-2 w-2/3 rounded-full bg-white/80" />
                </div>
                <div class="space-y-2">
                  <div class="h-2 rounded-full bg-white/70" />
                  <div class="h-2 w-3/4 rounded-full bg-white/70" />
                </div>
              </div>
            </div>
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="font-display font-bold text-ink">
                  {{ template.name }}
                </p>
                <p class="mt-1 text-sm leading-6 text-ink-muted">
                  {{ template.description }}
                </p>
              </div>
              <UBadge
                :color="template.category === 'ats' ? 'primary' : 'secondary'"
                variant="subtle"
                size="xs"
                class="rounded-full"
              >
                {{ template.category === 'ats' ? 'ATS' : 'Desain' }}
              </UBadge>
            </div>
          </UCard>
        </div>
      </UPageSection>

      <UPageSection
        id="how"
        title="Tiga langkah, selesai."
        description="Tidak ada wizard panjang. Cukup isi, pilih, unduh."
      >
        <div class="grid gap-5 md:grid-cols-3">
          <div
            v-for="step in steps"
            :key="step.number"
            class="rounded-[14px] border border-outline bg-white p-6"
          >
            <p class="font-display text-3xl font-bold text-sky-300">
              {{ step.number }}
            </p>
            <h3 class="font-display mt-3 text-xl font-bold text-ink">
              {{ step.title }}
            </h3>
            <p class="mt-2 text-base leading-7 text-ink-muted">
              {{ step.text }}
            </p>
          </div>
        </div>
      </UPageSection>

      <UPageSection>
        <UPageCTA
          title="Siap merapikan CV Anda?"
          description="Mulai dari biodata. Template dan unduhan bisa dipilih kapan saja."
          variant="subtle"
          :links="[
            {
              label: 'Buat akun',
              to: '/sign-up',
              trailingIcon: 'i-lucide-arrow-right',
              class: 'rounded-2xl font-semibold'
            },
            {
              label: 'Sudah punya akun',
              to: '/sign-in',
              variant: 'outline',
              color: 'neutral',
              class: 'rounded-2xl font-semibold'
            }
          ]"
        />
      </UPageSection>
    </UMain>

    <AppFooter />
  </div>
</template>
