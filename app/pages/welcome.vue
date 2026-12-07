<script setup lang="ts">
import { computed, ref } from 'vue'
import { MapPin } from 'lucide-vue-next'

const router = useRouter()
const currentStep = ref(0)

const steps = [
  {
    code: '01',
    title: 'Cari Kerja Terdekat, Upah Transparan',
    description:
      'Temukan pekerjaan harian di sekitar kelurahan Anda dengan filter radius 1–10 km. Nominal upah harian maupun per jam tampil jelas di awal tanpa potongan komisi.',
  },
  {
    code: '02',
    title: 'Aman dengan PIN Kehadiran 4-Digit',
    description:
      'Setiap kesepakatan dilindungi Kartu Kesepakatan Digital. Alamat presisi hanya terbuka setelah deal terkunci, dan kehadiran diverifikasi langsung dengan 4 digit PIN di lokasi.',
  },
  {
    code: '03',
    title: 'Bangun Paspor Kerja Digital',
    description:
      'Kumpulkan rating warga, foto hasil kerja, serta rekap penghasilan tunai bulanan yang tersimpan rapi sebagai bukti reputasi kerja pengganti CV.',
  },
]

const activeStep = computed(() => steps[currentStep.value]!)
const isLastStep = computed(() => currentStep.value === steps.length - 1)

function markGuideSeen() {
  if (import.meta.client) {
    try {
      localStorage.setItem('kerjain_guide_seen', 'true')
    } catch {
      // Abaikan jika localStorage dibatasi
    }
  }
}

function handleNext() {
  if (isLastStep.value) {
    markGuideSeen()
    router.push('/login')
    return
  }
  currentStep.value += 1
}

function handleSkip() {
  markGuideSeen()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-[100dvh] w-full bg-white grid lg:grid-cols-12">
    <!-- Kolom Kiri (Desktop): Panel Gelap Industrial Craft -->
    <aside class="hidden lg:flex lg:col-span-5 bg-[#18181B] text-white flex-col justify-between p-10 xl:p-12 border-r border-[#27272A]">
      <div class="inline-flex items-center gap-2.5">
        <span class="w-9 h-9 rounded-lg bg-[#D95D24] text-white inline-flex items-center justify-center shrink-0">
          <MapPin class="w-5 h-5" />
        </span>
        <span class="text-lg font-semibold tracking-tight text-white">KerjaIn</span>
      </div>

      <div class="space-y-6">
        <h2 class="text-2xl font-semibold tracking-tight leading-snug text-white">
          Kerja harian di sekitar rumah, upah jelas sebelum berangkat.
        </h2>

        <!-- Blok Tiket Informasi Nyata -->
        <div class="rounded-lg border border-[#27272A] bg-[#27272A]/50 p-4 space-y-2">
          <div class="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>CONTOH LOWONGAN TERDEKAT</span>
            <span class="text-[#D95D24] font-medium">TANPA POTONGAN</span>
          </div>
          <p class="text-sm font-semibold text-white">
            Bantu Angkat &amp; Tata Barang Toko
          </p>
          <p class="text-xs text-[#D4D4D8] tabular-nums">
            Rp 150.000/hari · Radius 2 km · Bayar Tunai / QRIS
          </p>
        </div>
      </div>

      <p class="text-xs text-[#A1A1AA]">
        Verifikasi kehadiran 4-digit PIN &amp; Paspor Kerja Digital.
      </p>
    </aside>

    <!-- Kolom Kanan (Desktop) / Full-Bleed (Mobile) -->
    <main class="lg:col-span-7 bg-white min-h-[100dvh] flex flex-col justify-between p-6 sm:p-10 lg:p-14">
      <!-- Header Atas -->
      <div class="w-full max-w-lg mx-auto lg:mx-0 space-y-5">
        <div class="flex items-center justify-between gap-4">
          <div class="inline-flex items-center gap-2 shrink-0 lg:hidden">
            <span class="w-8 h-8 rounded-lg bg-[#D95D24] text-white inline-flex items-center justify-center shrink-0">
              <MapPin class="w-4 h-4" />
            </span>
            <span class="text-base font-semibold tracking-tight text-[#18181B]">KerjaIn</span>
          </div>
          <span class="text-xs font-medium text-[#52525B] tabular-nums shrink-0">
            Langkah {{ currentStep + 1 }} dari {{ steps.length }}
          </span>
        </div>

        <!-- Progress Bar Tipis Lurus -->
        <div
          class="grid grid-cols-3 gap-2"
          role="progressbar"
          :aria-valuenow="currentStep + 1"
          aria-valuemin="1"
          :aria-valuemax="steps.length"
        >
          <span
            v-for="(_, index) in steps"
            :key="index"
            class="h-1 rounded-none transition-colors duration-200"
            :class="index <= currentStep ? 'bg-[#D95D24]' : 'bg-[#E4E4E7]'"
          />
        </div>
      </div>

      <!-- Konten Editorial -->
      <div class="w-full max-w-lg mx-auto lg:mx-0 py-8 space-y-4">
        <div class="text-sm font-semibold text-[#D95D24] tabular-nums tracking-wider">
          {{ activeStep.code }} / 0{{ steps.length }}
        </div>
        <h1 class="text-lg sm:text-xl font-semibold text-[#18181B] leading-snug tracking-tight">
          {{ activeStep.title }}
        </h1>
        <p class="text-sm text-[#52525B] leading-relaxed">
          {{ activeStep.description }}
        </p>
      </div>

      <!-- Baris Tombol Aksi -->
      <div class="w-full max-w-lg mx-auto lg:mx-0 flex items-center justify-between gap-3 pt-4 border-t border-[#E4E4E7]">
        <button
          type="button"
          @click="handleSkip"
          class="px-4 min-h-[44px] whitespace-nowrap shrink-0 text-sm font-medium text-[#52525B] hover:text-[#18181B] rounded-lg transition-colors"
        >
          Lewati
        </button>
        <button
          type="button"
          @click="handleNext"
          class="flex-1 sm:flex-none sm:min-w-[150px] px-5 min-h-[44px] whitespace-nowrap shrink-0 bg-[#18181B] hover:bg-[#27272A] text-white text-sm font-semibold rounded-lg flex items-center justify-center transition-colors"
        >
          {{ isLastStep ? 'Mulai Sekarang' : 'Lanjut' }}
        </button>
      </div>
    </main>
  </div>
</template>
