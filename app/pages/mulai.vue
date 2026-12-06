<script setup lang="ts">
import { computed, ref } from 'vue'
import { MapPin } from 'lucide-vue-next'

const router = useRouter()
const currentStep = ref(0)

const steps = [
  {
    title: 'Cari Kerja Terdekat, Upah Transparan',
    description:
      'Temukan pekerjaan harian di sekitar kelurahan Anda dengan filter radius 1–10 km. Nominal upah harian maupun per jam tampil jelas di awal tanpa potongan komisi.',
  },
  {
    title: 'Aman dengan PIN Kehadiran 4-Digit',
    description:
      'Setiap kesepakatan dilindungi Kartu Kesepakatan Digital. Alamat presisi hanya terbuka setelah deal terkunci, dan kehadiran diverifikasi langsung dengan 4 digit PIN di lokasi.',
  },
  {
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
  <div class="min-h-[100dvh] bg-white md:bg-[#F8F8F6] md:flex md:items-center md:justify-center md:p-6">
    <div class="min-h-[100dvh] md:min-h-0 w-full max-w-lg mx-auto bg-white md:border md:border-[#E5E7EB] md:rounded-2xl px-5 py-6 md:p-8 flex flex-col justify-between gap-6">
      <!-- Atas: Logo & Step Bar Tipis -->
      <div class="space-y-5">
        <div class="flex items-center justify-between gap-3">
          <div class="inline-flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-[#0F5C54] flex items-center justify-center shrink-0">
              <MapPin class="w-4 h-4 text-white" stroke-width="2" />
            </div>
            <span class="text-base font-semibold tracking-tight text-[#0F5C54]">
              KerjaIn
            </span>
          </div>

          <span class="text-xs font-medium text-[#6B7280] tabular-nums">
            Langkah {{ currentStep + 1 }} dari {{ steps.length }}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-1.5" role="progressbar" :aria-valuenow="currentStep + 1" aria-valuemin="1" :aria-valuemax="steps.length">
          <div
            v-for="(step, idx) in steps"
            :key="step.title"
            class="h-1 rounded-full transition-colors duration-200"
            :class="idx <= currentStep ? 'bg-[#0F5C54]' : 'bg-[#E5E7EB]'"
          />
        </div>
      </div>

      <!-- Tengah: Ilustrasi SVG Garis Minimalis & Konten -->
      <div class="py-4 space-y-6 text-center">
        <div class="w-28 h-28 mx-auto rounded-2xl bg-[#F8F8F6] border border-[#E5E7EB] flex items-center justify-center">
          <!-- Langkah 1 SVG: Radius & Lokasi -->
          <svg
            v-if="currentStep === 0"
            class="w-14 h-14 text-[#0F5C54]"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="22" stroke="#0F5C54" stroke-width="1.75" stroke-dasharray="4 4" />
            <circle cx="32" cy="32" r="12" stroke="#0F5C54" stroke-width="1.75" />
            <path d="M32 22C28.686 22 26 24.686 26 28C26 32.5 32 39 32 39C32 39 38 32.5 38 28C38 24.686 35.314 22 32 22Z" stroke="#0F5C54" stroke-width="1.75" stroke-linejoin="round" />
            <circle cx="32" cy="28" r="2" fill="#0F5C54" />
          </svg>

          <!-- Langkah 2 SVG: PIN 4-Digit & Perisai -->
          <svg
            v-else-if="currentStep === 1"
            class="w-14 h-14 text-[#0F5C54]"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <path d="M32 10L48 16V30C48 41 41 49.5 32 53C23 49.5 16 41 16 30V16L32 10Z" stroke="#0F5C54" stroke-width="1.75" stroke-linejoin="round" />
            <rect x="23" y="27" width="18" height="12" rx="2.5" stroke="#0F5C54" stroke-width="1.75" />
            <path d="M27 27V24C27 21.239 29.239 19 32 19C34.761 19 37 21.239 37 24V27" stroke="#0F5C54" stroke-width="1.75" />
            <circle cx="32" cy="33" r="1.75" fill="#0F5C54" />
          </svg>

          <!-- Langkah 3 SVG: Paspor Kerja Digital -->
          <svg
            v-else
            class="w-14 h-14 text-[#0F5C54]"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <rect x="16" y="12" width="32" height="40" rx="4" stroke="#0F5C54" stroke-width="1.75" />
            <circle cx="32" cy="25" r="5" stroke="#0F5C54" stroke-width="1.75" />
            <path d="M24 38H40" stroke="#0F5C54" stroke-width="1.75" stroke-linecap="round" />
            <path d="M26 44H38" stroke="#0F5C54" stroke-width="1.75" stroke-linecap="round" />
          </svg>
        </div>

        <div class="space-y-2 max-w-md mx-auto">
          <h1 class="text-lg sm:text-xl font-semibold tracking-tight text-[#111827]">
            {{ activeStep.title }}
          </h1>
          <p class="text-sm font-normal text-[#6B7280] leading-relaxed">
            {{ activeStep.description }}
          </p>
        </div>
      </div>

      <!-- Bawah: Tombol Sejajar -->
      <div class="grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          class="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-sm font-medium text-[#6B7280] transition-colors"
          @click="handleSkip"
        >
          Lewati
        </button>
        <button
          type="button"
          class="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-sm font-medium transition-colors"
          @click="handleNext"
        >
          {{ isLastStep ? 'Mulai Sekarang' : 'Lanjut' }}
        </button>
      </div>
    </div>
  </div>
</template>
