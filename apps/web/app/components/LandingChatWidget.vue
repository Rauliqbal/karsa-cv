<script setup lang="ts">
type ChatMessage = { role: 'assistant' | 'user'; text: string }

const isOpen = ref(false)
const draft = ref('')
const messages = ref<ChatMessage[]>([
  { role: 'assistant', text: 'Halo! Aku Naura. Mau bikin CV yang menarik perhatian rekruter? Aku siap bantu dari awal!' }
])

const suggestions = [
  { label: 'Cara mulai', question: 'Bagaimana cara mulai membuat CV?' },
  { label: 'Pilih template', question: 'Template mana yang sebaiknya saya pilih?' },
  { label: 'Tips CV', question: 'Ada tips menulis CV?' }
]

const preparedAnswers = [
  {
    matches: /\b(mulai|mulaiin|mulai membuat|cara buat|cara bikin|buat cv|bikin cv|langkah pertama|daftar|akun)\b/,
    answer: 'Mulai dengan masuk atau buat akun Karsa. Setelah itu, buka bagian Biodata dan isi informasi kontak, pengalaman, pendidikan, serta keahlian. Pratinjau CV akan mengikuti perubahan datamu.'
  },
  {
    matches: /\b(template|desain|tampilan|gaya|layout|klasik|modern|ringkas)\b/,
    answer: 'Pilih template sesuai kebutuhanmu. Template ATS cocok untuk lamaran lewat portal kerja, sedangkan template desain memberi sentuhan visual lebih personal. Kamu bisa melihat pratinjau dan menggantinya kapan saja.'
  },
  {
    matches: /\b(ats|sistem seleksi|robot|mesin|lolos ats)\b/,
    answer: 'Untuk sistem ATS, gunakan template ATS yang tersedia, tulis judul bagian dengan jelas, dan gunakan istilah yang sesuai dengan lowongan. Hindari menaruh informasi penting hanya di gambar atau ikon.'
  },
  {
    matches: /\b(tips|saran|menulis|isi cv|pengalaman|deskripsi|keahlian|skill|fresh graduate|freshgrad)\b/,
    answer: 'Tulis pengalaman dengan hasil yang konkret: apa yang kamu kerjakan, bagaimana caranya, dan apa dampaknya. Sesuaikan keahlian dengan lowongan, gunakan kalimat ringkas, lalu periksa kembali ejaan dan tanggal.'
  },
  {
    matches: /\b(unduh|download|ekspor|format|pdf|docx|png|cetak)\b/,
    answer: 'Buka halaman Pratinjau lalu pilih Unduh. Karsa menyediakan format PDF untuk dikirim, DOCX untuk diedit, dan PNG untuk dibagikan sebagai gambar.'
  },
  {
    matches: /\b(gratis|bayar|biaya|harga|langganan)\b/,
    answer: 'Kamu bisa mulai membuat CV tanpa biaya. Buat akun agar biodata dan CV-mu tersimpan dan bisa digunakan lagi.'
  },
  {
    matches: /\b(simpan|data|aman|privasi|akun)\b/,
    answer: 'Data CV tersimpan di akunmu sehingga bisa dibuka lagi saat kamu kembali. Gunakan akun pribadi dan keluar setelah selesai memakai perangkat bersama.'
  }
]

const answerFor = (question: string) => {
  const normalized = question
    .toLocaleLowerCase('id-ID')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  return preparedAnswers.find(item => item.matches.test(normalized))?.answer
    ?? 'Aku belum punya jawaban untuk pertanyaan itu. Coba tanyakan tentang cara mulai, pilihan template, tips CV, ATS, atau cara mengunduh.'
}

const sendMessage = (question = draft.value) => {
  const text = question.trim()
  if (!text) return

  messages.value.push({ role: 'user', text })
  messages.value.push({ role: 'assistant', text: answerFor(text) })
  draft.value = ''
}
</script>

<template>
  <div class="group fixed right-6 bottom-6 z-[60] flex flex-col items-end gap-3">
    <section
      v-if="isOpen"
      class="mb-1 flex max-h-[min(560px,calc(100dvh-7rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[24px] border border-[#e6e8e0] bg-white shadow-[0_24px_60px_rgba(18,32,26,0.2)] dark:border-[#2a3732] dark:bg-[#17201c]"
      aria-label="Chat bantuan Naura"
    >
      <header class="flex items-center gap-3 bg-gradient-to-br from-[#0e8560] to-[#064e38] px-4 py-3.5 text-white">
        <span class="grid size-[42px] shrink-0 place-items-center rounded-full bg-white text-[#0b7a55]">
          <UIcon name="i-lucide-bot" class="size-6" />
        </span>
        <span>
          <span class="block text-[15px] font-extrabold">Naura, asisten Karsa</span>
          <span class="block text-xs text-white/85">Siap membantu kamu</span>
        </span>
      </header>

      <div class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-[#fafaf6] p-4 dark:bg-[#101815]">
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-6"
          :class="message.role === 'assistant'
            ? 'self-start rounded-tl-sm border border-[#e6e8e0] bg-white text-[#34433b] dark:border-[#2a3732] dark:bg-[#17201c] dark:text-[#d6e0da]'
            : 'self-end rounded-tr-sm bg-[#0b7a55] text-white'"
        >
          {{ message.text }}
        </div>
        <div v-if="messages.length === 1" class="flex flex-wrap gap-2">
          <button
            v-for="question in suggestions"
            :key="question.label"
            type="button"
            class="rounded-full border border-[#0b7a55] bg-white px-3 py-2 text-xs font-semibold text-[#0b7a55] transition hover:bg-[#eef8f3] dark:border-[#4e8f72] dark:bg-[#17201c] dark:text-[#8fd3b3] dark:hover:bg-[#1c2a24]"
            @click="sendMessage(question.question)"
          >
            {{ question.label }}
          </button>
        </div>
      </div>

      <form class="flex items-center gap-2 border-t border-[#e6e8e0] bg-white p-3 dark:border-[#2a3732] dark:bg-[#17201c]" @submit.prevent="sendMessage()">
        <input
          v-model="draft"
          aria-label="Tulis pertanyaan"
          autocomplete="off"
          class="min-h-11 min-w-0 flex-1 rounded-full border border-[#d5d9cf] bg-white px-4 text-sm text-[#12201a] outline-none placeholder:text-[#8a928d] focus:border-[#0b7a55] dark:border-[#3b4a42] dark:bg-[#101815] dark:text-[#e9efea] dark:placeholder:text-[#8b958f] focus:ring-2 focus:ring-[#0b7a55]/15"
          placeholder="Tulis pertanyaanmu..."
        >
        <button
          type="submit"
          aria-label="Kirim pesan"
          class="grid size-11 shrink-0 place-items-center rounded-full bg-[#0b7a55] text-white transition hover:bg-[#075e41]"
        >
          <UIcon name="i-lucide-send" class="size-5" />
        </button>
      </form>
    </section>

    <div v-if="!isOpen" class="flex items-center gap-3">
      <span class="pointer-events-none rounded-[15px] border border-[#e6e8e0] bg-[#fffefa] px-4 py-2.5 text-sm font-semibold text-[#26352e] shadow-[0_10px_24px_rgba(18,32,26,0.12)] dark:border-[#2a3732] dark:bg-[#17201c] dark:text-[#e9efea]">
        Butuh bantuan? Tanya Naura!
      </span>
      <button
        type="button"
        aria-label="Buka chat bantuan Naura"
        class="relative grid size-[60px] place-items-center rounded-full bg-gradient-to-br from-[#0e8560] to-[#075e41] text-white shadow-[0_12px_28px_rgba(11,122,85,0.4)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0b7a55]"
        @click="isOpen = true"
      >
        <UIcon name="i-lucide-message-square-more" class="size-6" />
        <span class="absolute -top-0.5 right-0 size-[17px] rounded-full border-2 border-[#fafaf6] bg-[#f29e6b] dark:border-[#0c1210]" />
      </button>
    </div>
    <button
      v-else
      type="button"
      aria-label="Tutup chat bantuan Naura"
      class="grid size-[60px] place-items-center rounded-full bg-gradient-to-br from-[#0e8560] to-[#075e41] text-white shadow-[0_12px_28px_rgba(11,122,85,0.4)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0b7a55]"
      @click="isOpen = false"
    >
      <UIcon name="i-lucide-x" class="size-7" />
    </button>
  </div>
</template>
