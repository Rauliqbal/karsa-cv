<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'id' },
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap'
    }
  ]
})

useSeoMeta({
  title: 'Karsa CV - Buat CV Profesional dan Ramah ATS',
  description: 'Buat CV profesional dengan mudah. Isi data, pilih template ramah ATS, lalu unduh sebagai PDF, DOCX, atau PNG.',
  ogTitle: 'Karsa CV - Buat CV Profesional dan Ramah ATS',
  ogDescription: 'Buat CV profesional dengan mudah. Isi data, pilih template ramah ATS, lalu unduh sebagai PDF, DOCX, atau PNG.',
  ogType: 'website',
  ogSiteName: 'Karsa CV',
  ogLocale: 'id_ID',
  twitterCard: 'summary'
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
