<script setup lang="ts">
import featurePeopleImage from "~/assets/images/feature1.png";
import featureLaptopImage from "~/assets/images/feature2.png";
import ctaImage from "~/assets/images/cta.png";

useSeoMeta({
  title: 'Karsa CV - Buat CV Profesional yang Siap Dilirik',
  description: 'Buat CV profesional dengan mudah. Isi data, pilih template ramah ATS, lalu unduh CV sebagai PDF, DOCX, atau PNG.',
  ogTitle: 'Karsa CV - Buat CV Profesional yang Siap Dilirik',
  ogDescription: 'Buat CV profesional dengan mudah. Isi data, pilih template ramah ATS, lalu unduh CV sebagai PDF, DOCX, atau PNG.',
  ogType: 'website',
  ogUrl: 'https://karsacv.rauliqbal.my.id/',
  twitterTitle: 'Karsa CV - Buat CV Profesional yang Siap Dilirik',
  twitterDescription: 'Buat CV profesional dengan mudah. Isi data, pilih template ramah ATS, lalu unduh CV sebagai PDF, DOCX, atau PNG.',
  twitterCard: 'summary',
  robots: 'index, follow'
});

useHead({
  link: [{ rel: 'canonical', href: 'https://karsacv.rauliqbal.my.id/' }]
});

const features = [
  {
    icon: "i-lucide-zap",
    title: "Cepat banget",
    description:
      "Isi form sederhana, CV langsung terbentuk dalam hitungan menit.",
  },
  {
    icon: "i-lucide-scan-search",
    title: "Ramah ATS",
    description: "Struktur yang jelas membantu sistem seleksi membaca CV-mu.",
  },
  {
    icon: "i-lucide-layout-template",
    title: "Template bersih",
    description:
      "Pilih gaya yang cocok. Data CV-mu tetap aman saat berganti template.",
  },
  {
    icon: "i-lucide-copy-check",
    title: "Isi sekali, pakai berkali-kali",
    description: "Simpan datamu dan siapkan CV berbeda untuk setiap lowongan.",
  },
  {
    icon: "i-lucide-download",
    title: "Unduh dalam 3 format",
    description:
      "Simpan sebagai PDF, PNG, atau DOCX dan langsung kirim lamaran.",
  },
];

const steps = [
  {
    number: "1",
    title: "Isi datamu",
    text: "Ceritakan pengalaman, pendidikan, dan keahlianmu. Ada panduan di setiap bagian.",
  },
  {
    number: "2",
    title: "Pilih template",
    text: "Lihat hasilnya langsung dan pilih gaya yang cocok dengan bidang kerjamu.",
  },
  {
    number: "3",
    title: "Unduh & lamar",
    text: "Simpan CV sebagai PDF, PNG, atau DOCX, lalu kirim lamaran dengan percaya diri.",
  },
];

const faqs = [
  {
    question: "Apakah Karsa bisa dipakai gratis?",
    answer:
      "Kamu bisa mulai membuat CV tanpa biaya. Masuk atau buat akun untuk menyimpan datamu.",
  },
  {
    question: "Apakah saya perlu keahlian desain?",
    answer:
      "Tidak. Template sudah dirancang rapi, kamu tinggal mengisi data dan memilih tampilan.",
  },
  {
    question: "Apakah CV dari Karsa bisa dibaca sistem ATS?",
    answer:
      "Karsa menyediakan template ATS dengan struktur sederhana yang mudah dibaca sistem seleksi.",
  },
  {
    question: "Format unduhan apa saja yang tersedia?",
    answer: "CV dapat diunduh sebagai PDF, PNG, dan DOCX.",
  },
];
</script>

<template>
  <div class="landing-page">
    <AppHeader />
    <main>
      <section class="hero-shell">
        <div class="hero-grid" aria-hidden="true" />
        <div class="hero-glow" aria-hidden="true" />
        <div class="landing-wrap hero-content">
          <div class="hero-copy">
            <span class="eyebrow"
              ><span class="eyebrow-dot" /> Bikin CV tanpa ribet, tanpa
              pusing</span
            >
            <h1>
              Wujudkan karier impianmu, mulai dari
              <span>CV yang berkarsa.</span>
            </h1>
            <p class="hero-description">
              Isi data, pilih template, unduh CV. Selesai dalam hitungan menit.
              Karsa membantumu menyusun pengalaman jadi CV yang enak dibaca
              manusia dan sistem ATS.
            </p>
            <div class="mt-7 flex flex-wrap items-center gap-3">
              <UButton
                to="/sign-up"
                size="xl"
                trailing-icon="i-lucide-arrow-right"
                class="rounded-full bg-gradient-to-br from-[#0e8560] to-[#075e41] text-white shadow-lg shadow-[#0b7a55]/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >Ayo, buat CV sekarang</UButton
              >
              <a class="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#d5d9cf] bg-white/70 px-6 text-[15px] font-bold text-[#12201a] transition hover:border-[#12201a] hover:bg-white dark:border-[#3b4a42] dark:bg-[#17201c] dark:text-[#e9efea] dark:hover:border-[#8fd3b3] dark:hover:bg-[#1c2a24]" href="#template"
                >Lihat template</a
              >
            </div>
            <div class="hero-promises">
              <span><UIcon name="i-lucide-check" /> Gratis dicoba</span
              ><span><UIcon name="i-lucide-check" /> Tanpa ribet</span
              ><span
                ><UIcon name="i-lucide-check" /> Siap dalam hitungan menit</span
              >
            </div>
          </div>

          <div class="hero-preview-wrap" aria-label="Contoh tampilan CV Karsa">
            <div class="preview-orbit orbit-one" />
            <div class="preview-orbit orbit-two" />
            <div class="resume-preview">
              <div class="resume-sidebar">
                <div class="resume-avatar">NA</div>
                <div class="resume-line light-line wide" />
                <div class="resume-line light-line" />
                <div class="resume-label">KONTAK</div>
                <div class="resume-line light-line" />
                <div class="resume-line light-line short" />
                <div class="resume-label">KEAHLIAN</div>
                <div class="resume-chip" />
                <div class="resume-chip half" />
                <div class="resume-chip" />
              </div>
              <div class="resume-main">
                <span class="resume-badge"
                  ><UIcon name="i-lucide-check" /> Ramah ATS</span
                >
                <div class="resume-name">Nadia Anindya</div>
                <div class="resume-role">Marketing Specialist</div>
                <div class="resume-section">
                  <strong>PROFIL</strong>
                  <div class="resume-line" />
                  <div class="resume-line long" />
                  <div class="resume-line mid" />
                </div>
                <div class="resume-section">
                  <strong>PENGALAMAN</strong><b>Digital Marketing Associate</b>
                  <div class="resume-line" />
                  <div class="resume-line long" />
                </div>
                <div class="resume-section">
                  <strong>PENDIDIKAN</strong><b>Universitas Indonesia</b>
                  <div class="resume-line mid" />
                </div>
              </div>
            </div>
            <div class="preview-note">
              <UIcon name="i-lucide-file-down" /> Siap diunduh dalam PDF
            </div>
          </div>
        </div>
      </section>

      <section class="trust-strip">
        <div class="landing-wrap trust-items">
          <span>Template rapi & profesional</span
          ><span>Isi data sekali, pakai berkali-kali</span
          ><span>Tampilan langsung terlihat</span
          ><span>Sepenuhnya Bahasa Indonesia</span>
        </div>
      </section>

      <section id="fitur" class="landing-wrap landing-section">
        <div class="section-heading">
          <span class="section-kicker">FITUR KARSA</span>
          <h2>Semua yang kamu butuhkan, tanpa yang bikin bingung.</h2>
          <p>
            Karsa dibuat sederhana supaya kamu cepat sampai ke tujuan: CV yang
            siap dikirim.
          </p>
        </div>
        <div class="feature-grid">
          <article class="feature-card feature-story">
            <div>
              <span class="section-kicker">LANGKAH BARU DIMULAI</span>
              <h3>Dibuat untuk kamu yang siap melangkah.</h3>
              <p>
                Dari fresh graduate sampai profesional yang ingin pindah haluan,
                Karsa menemani setiap langkahmu.
              </p>
            </div>
            <div class="story-art">
              <img
                class="story-image"
                :src="featurePeopleImage"
                alt="Dua orang berdiskusi sambil membawa berkas dan dokumen"
              />
              <span class="story-caption"><UIcon name="i-lucide-circle-check" /> Siap melangkah</span>
            </div>
          </article>
          <article
            v-for="feature in features.slice(0, 2)"
            :key="feature.title"
            class="feature-card"
          >
            <span class="feature-icon"><UIcon :name="feature.icon" /></span>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
            <div v-if="feature.title === 'Ramah ATS'" class="ats-bars">
              <i /><i /><i /><i />
            </div>
          </article>
          <article class="feature-card feature-wide">
            <div class="feature-wide-copy">
              <span class="feature-icon"
                ><UIcon :name="features[2]!.icon"
              /></span>
              <h3>{{ features[2]!.title }}</h3>
              <p>{{ features[2]!.description }}</p>
            </div>
            <div class="mini-templates">
              <div class="mini-template"><i /><b /><em /></div>
              <div class="mini-template active"><i /><b /><em /></div>
              <div class="mini-template"><i /><b /><em /></div>
            </div>
          </article>
          <article class="feature-card feature-dark feature-wide">
            <div class="feature-laptop-copy">
              <h3>{{ features[3]!.title }}</h3>
              <p>Simpan datamu, lalu buat CV berbeda untuk setiap lowongan.</p>
            </div>
            <div class="feature-laptop-art">
              <img :src="featureLaptopImage" alt="Tangan mengetik di laptop" />
              <div class="feature-laptop-overlay" />
            </div>
          </article>
          <article class="feature-card feature-download">
            <div>
              <span class="feature-icon"
                ><UIcon name="i-lucide-download"
              /></span>
              <h3>{{ features[4]!.title }}</h3>
              <p>{{ features[4]!.description }}</p>
            </div>
            <span class="format-pills"><i>PDF</i><i>PNG</i><i>DOCX</i></span>
          </article>
        </div>
      </section>

      <section id="cara" class="landing-wrap landing-section">
        <div class="steps-panel">
          <div class="section-heading centered">
            <span class="section-kicker">CARA KERJA</span>
            <h2>Tiga langkah menuju CV andalan.</h2>
            <p>Semudah itu. Serius.</p>
          </div>
          <div class="steps-grid">
            <article v-for="step in steps" :key="step.number" class="step-card">
              <span class="step-number">{{ step.number }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.text }}</p>
            </article>
          </div>
        </div>
      </section>

      <section id="template" class="landing-wrap landing-section">
        <div class="section-heading">
          <span class="section-kicker">PILIH TAMPILAN</span>
          <h2>Pilih gaya yang paling kamu banget.</h2>
          <p>
            Tiga tampilan, satu tujuan: bikin kesan pertama yang meyakinkan.
          </p>
        </div>
        <div class="template-grid">
          <NuxtLink
            v-for="(template, index) in cvTemplates.slice(0, 3)"
            :key="template.id"
            to="/sign-up"
            class="template-card"
            ><div class="template-paper" :class="`template-paper-${index + 1}`">
              <div class="paper-side" />
              <div class="paper-content">
                <i /><b /><b /><em /><em /><em /><i
                  class="paper-section"
                /><b /><em />
              </div>
            </div>
            <div class="template-title">
              <div>
                <h3>{{ template.name }}</h3>
                <p>{{ template.description }}</p>
              </div>
              <span class="template-arrow"
                ><UIcon name="i-lucide-arrow-up-right"
              /></span></div
          ></NuxtLink>
        </div>
      </section>

      <section id="faq" class="landing-wrap landing-section faq-section">
        <div class="section-heading centered">
          <span class="section-kicker">FAQ</span>
          <h2>Masih penasaran?</h2>
        </div>
        <div class="faq-list">
          <details v-for="faq in faqs" :key="faq.question" class="faq-item">
            <summary>{{ faq.question }}<UIcon name="i-lucide-plus" /></summary>
            <p>{{ faq.answer }}</p>
          </details>
        </div>
      </section>

      <section class="landing-wrap cta-section">
        <div class="cta-panel">
          <div class="cta-copy">
            <span class="cta-chip">Kamu siap? Kami siap!</span>
            <h2>Yuk, mulai ceritamu hari ini!</h2>
            <p>
              Satu CV yang tepat bisa membuka pintu kesempatan besar. Kami
              temani kamu dari halaman kosong sampai siap melamar.
            </p>
            <div class="mt-7 flex flex-wrap items-center gap-3">
              <UButton
                to="/sign-up"
                size="xl"
                trailing-icon="i-lucide-arrow-right"
                class="rounded-full bg-white text-[#0b7a55] shadow-md transition hover:-translate-y-0.5 hover:bg-white"
                >Ayo, buat CV sekarang</UButton
              ><a href="#template" class="inline-flex min-h-[40px] items-center justify-center rounded-full border border-white/70 px-6 text-[15px] font-bold text-white transition hover:bg-white/10"
                >Lihat template</a
              >
            </div>
            <div class="cta-promises">
              <span>✓ Gratis dicoba</span><span>✓ Tanpa ribet</span
              ><span>✓ Siap dalam hitungan menit</span>
            </div>
          </div>

          <div class="cta-art">
            <div class="cta-bubble">Ayo, bikin CV-mu bareng Karsa!</div>
            <img
              class="cta-image"
              :src="ctaImage"
              alt="Perempuan tersenyum sambil mengerjakan CV di laptop"
            />
          </div>
        </div>
      </section>
    </main>
    <AppFooter />
    <LandingChatWidget />
  </div>
</template>
