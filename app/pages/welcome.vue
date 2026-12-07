<script setup lang="ts">
import { computed, ref } from 'vue'
import { Award, MapPin, ShieldCheck } from 'lucide-vue-next'

const router = useRouter()
const currentStep = ref(0)

const steps = [
  {
    icon: MapPin,
    title: 'Cari Kerja Terdekat, Upah Transparan',
    description:
      'Temukan pekerjaan harian di sekitar kelurahan Anda dengan filter radius 1–10 km. Nominal upah harian maupun per jam tampil jelas di awal tanpa potongan komisi.',
  },
  {
    icon: ShieldCheck,
    title: 'Aman dengan PIN Kehadiran 4-Digit',
    description:
      'Setiap kesepakatan dilindungi Kartu Kesepakatan Digital. Alamat presisi hanya terbuka setelah deal terkunci, dan kehadiran diverifikasi langsung dengan 4 digit PIN di lokasi.',
  },
  {
    icon: Award,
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
  <div class="min-h-[100dvh] w-full bg-[#F8F8F6] flex items-center justify-center p-4 sm:p-6">
    <section
      aria-label="Panduan Awal KerjaIn"
      class="w-full max-w-md bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 flex flex-col gap-6 shadow-sm"
    >
      <!-- 1. Baris Header -->
      <div class="flex items-center justify-between gap-4">
        <div class="inline-flex items-center gap-2 shrink-0">
          <span class="w-8 h-8 rounded-lg bg-[#0F5C54] text-white inline-flex items-center justify-center shrink-0">
            <MapPin class="w-4 h-4" />
          </span>
          <span class="text-base font-semibold tracking-tight text-[#111827]">KerjaIn</span>
        </div>
        <span class="text-xs font-medium text-[#6B7280] tabular-nums shrink-0">
          Langkah {{ currentStep + 1 }} dari {{ steps.length }}
        </span>
      </div>

      <!-- 2. Progress Bar 3 Langkah -->
      <div class="grid grid-cols-3 gap-2" role="progressbar" :aria-valuenow="currentStep + 1" aria-valuemin="1" :aria-valuemax="steps.length">
        <span
          v-for="(_, index) in steps"
          :key="index"
          class="h-1.5 rounded-full transition-colors duration-200"
          :class="index <= currentStep ? 'bg-[#0F5C54]' : 'bg-[#E5E7EB]'"
        />
      </div>

      <!-- 3. Area Ilustrasi & Konten -->
      <div class="flex flex-col items-start gap-4 py-2">
        <div class="w-14 h-14 rounded-2xl bg-[#0F5C54]/10 text-[#0F5C54] flex items-center justify-center shrink-0">
          <component :is="activeStep.icon" class="w-7 h-7" />
        </div>
        <div class="space-y-2">
          <h1 class="text-lg sm:text-xl font-semibold text-[#111827] leading-snug tracking-tight">
            {{ activeStep.title }}
          </h1>
          <p class="text-sm text-[#6B7280] leading-relaxed">
            {{ activeStep.description }}
          </p>
        </div>
      </div>

      <!-- 4. Baris Tombol Aksi -->
      <div class="flex items-center justify-between gap-3 pt-2 border-t border-[#E5E7EB]">
        <button
          type="button"
          @click="handleSkip"
          class="px-4 min-h-[44px] whitespace-nowrap shrink-0 text-sm font-medium text-[#6B7280] hover:text-[#111827] rounded-xl transition-colors"
        >
          Lewati
        </button>
        <button
          type="button"
          @click="handleNext"
          class="flex-1 sm:flex-none sm:min-w-[140px] px-5 min-h-[44px] whitespace-nowrap shrink-0 bg-[#0F5C54] hover:bg-[#0c4a43] text-white text-sm font-semibold rounded-xl flex items-center justify-center transition-colors"
        >
          {{ isLastStep ? 'Mulai Sekarang' : 'Lanjut' }}
        </button>
      </div>
    </section>
  </div>
</template>
