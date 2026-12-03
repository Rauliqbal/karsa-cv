<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
}>()
</script>

<template>
  <div class="min-h-screen bg-paper">
    <div class="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[1.05fr_0.95fr]">
      <aside class="relative hidden overflow-hidden bg-sky-50 px-12 py-12 lg:flex lg:flex-col lg:justify-between">
        <div class="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-sun-bright/25 blur-3xl" />
        <div class="pointer-events-none absolute -bottom-28 -left-16 size-96 rounded-full bg-leaf-soft/70 blur-3xl" />

        <NuxtLink
          to="/"
          class="relative z-10 w-fit rounded-xl p-1"
        >
          <AppLogo class="h-10 w-auto" />
        </NuxtLink>

        <div class="relative z-10 max-w-lg">
          <UBadge
            color="primary"
            variant="subtle"
            size="sm"
            class="rounded-full"
          >
            CV yang enak dibaca
          </UBadge>
          <h1 class="font-display mt-6 text-4xl leading-tight font-bold tracking-tight text-ink sm:text-5xl">
            Cerita kerja Anda, dirapikan dengan tenang.
          </h1>
          <p class="mt-5 text-lg leading-8 text-ink-muted">
            Isi biodata sekali, pilih template yang cocok, lalu unduh CV siap kirim dalam DOCX, PNG, atau PDF.
          </p>

          <ul class="mt-10 space-y-4">
            <li class="flex items-start gap-3">
              <span class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-sky-600 shadow-soft">
                <UIcon
                  name="i-lucide-shield-check"
                  class="size-5"
                />
              </span>
              <span class="text-base text-ink-muted">Template ATS tanpa dekorasi yang membingungkan mesin.</span>
            </li>
            <li class="flex items-start gap-3">
              <span class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-leaf-deep shadow-soft">
                <UIcon
                  name="i-lucide-file-check-2"
                  class="size-5"
                />
              </span>
              <span class="text-base text-ink-muted">Tiga format unduhan, semuanya dari data yang sama.</span>
            </li>
            <li class="flex items-start gap-3">
              <span class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-sun-deep shadow-soft">
                <UIcon
                  name="i-lucide-sparkles"
                  class="size-5"
                />
              </span>
              <span class="text-base text-ink-muted">Tampilan hangat dan jelas, bukan sekadar serius.</span>
            </li>
          </ul>
        </div>

        <p class="relative z-10 text-sm text-ink-subtle">
          Satu akun. Semua versi CV Anda.
        </p>
      </aside>

      <main class="relative flex items-center justify-center px-5 py-10 sm:px-10">
        <div class="absolute right-5 top-5">
          <UColorModeButton
            color="neutral"
            variant="ghost"
            size="sm"
            class="rounded-xl"
          />
        </div>
        <div class="w-full max-w-md">
          <NuxtLink
            to="/"
            class="mb-8 inline-flex rounded-xl p-1 lg:hidden"
          >
            <AppLogo class="h-9 w-auto" />
          </NuxtLink>

          <h2 class="font-display text-3xl font-bold tracking-tight text-ink">
            {{ title }}
          </h2>
          <p class="mt-2 text-base leading-7 text-ink-muted">
            {{ subtitle }}
          </p>

          <div class="mt-8 rounded-[28px] border border-outline bg-paper p-6 shadow-soft sm:p-8">
            <slot />
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
