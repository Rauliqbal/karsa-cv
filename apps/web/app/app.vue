<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'id' },
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&family=Source+Sans+3:wght@400;500;600;700&display=swap'
    }
  ]
})

useSeoMeta({
  title: 'Karsa CV — Buat CV yang mudah dibaca',
  description: 'Pembuat CV dengan template ramah ATS, form biodata lengkap, dan unduhan DOCX, PNG, serta PDF.',
  ogTitle: 'Karsa CV',
  ogDescription: 'Buat CV yang jelas dan mudah dibaca, lalu unduh sebagai DOCX, PNG, atau PDF.'
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
