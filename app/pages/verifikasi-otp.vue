<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { MapPin } from 'lucide-vue-next'

const router = useRouter()
const { currentUser } = useKerjaInState()

const otpDigits = ref<string[]>(['', '', '', '', '', ''])
const inputRefs = ref<Array<HTMLInputElement | null>>([])
const secondsLeft = ref(59)
let timerId: number | null = null

const targetEmail = computed(() => currentUser.value.email || 'budi.santoso@gmail.com')

const formattedTimer = computed(() => {
  const s = String(secondsLeft.value).padStart(2, '0')
  return `00:${s}`
})

function markGuideSeen() {
  if (import.meta.client) {
    localStorage.setItem('kerjain_guide_seen', 'true')
  }
}

function startTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId)
  }
  secondsLeft.value = 59
  timerId = window.setInterval(() => {
    if (secondsLeft.value > 0) {
      secondsLeft.value -= 1
    } else if (timerId !== null) {
      window.clearInterval(timerId)
      timerId = null
    }
  }, 1000)
}

onMounted(() => {
  startTimer()
})

onBeforeUnmount(() => {
  if (timerId !== null) {
    window.clearInterval(timerId)
  }
})

function setInputRef(el: unknown, index: number) {
  inputRefs.value[index] = el as HTMLInputElement | null
}

function handleInput(index: number, event: Event) {
  const target = event.target as HTMLInputElement
  const digit = target.value.replace(/\D/g, '').slice(-1)
  otpDigits.value[index] = digit
  target.value = digit

  if (digit && index < 5) {
    inputRefs.value[index + 1]?.focus()
  }
}

function handleKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace' && !otpDigits.value[index] && index > 0) {
    inputRefs.value[index - 1]?.focus()
  }
}

function handlePaste(event: ClipboardEvent) {
  const pasted = event.clipboardData?.getData('text') || ''
  const digits = pasted.replace(/\D/g, '').slice(0, 6).split('')
  if (digits.length === 0) return

  event.preventDefault()
  for (let i = 0; i < 6; i++) {
    otpDigits.value[i] = digits[i] || ''
  }
  const focusIdx = Math.min(5, digits.length)
  inputRefs.value[focusIdx]?.focus()
}

function handleVerify() {
  router.push('/onboarding-profil')
}

function handleResend() {
  if (secondsLeft.value > 0) return
  startTimer()
}
</script>

<template>
  <div class="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
    <!-- Sisi Kiri: Panel Solid Deep Teal (Desktop) -->
    <section class="hidden lg:flex lg:flex-col lg:justify-between bg-[#18181B] text-white min-h-screen p-12">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
          <MapPin class="w-5 h-5 text-white" stroke-width="2" />
        </div>
        <span class="text-xl font-semibold tracking-tight text-white">
          KerjaIn
        </span>
      </div>

      <div class="space-y-4 max-w-md">
        <h2 class="text-2xl font-semibold leading-snug text-white">
          Keamanan akun dimulai dari verifikasi email.
        </h2>
        <p class="text-sm font-normal text-white/80 leading-relaxed">
          Masukkan 6 digit kode verifikasi yang kami kirimkan ke email Anda untuk melanjutkan ke pengaturan profil awal.
        </p>
      </div>

      <div class="text-xs font-normal text-white/60">
        © 2026 KerjaIn
      </div>
    </section>

    <!-- Sisi Kanan: Form Verifikasi OTP -->
    <section class="flex items-center justify-center p-6 sm:p-12 bg-white min-h-screen">
      <div class="w-full max-w-md space-y-6">
        <!-- Logo Ringkas di Mobile -->
        <div class="flex items-center gap-2 lg:hidden">
          <div class="w-8 h-8 rounded-lg bg-[#18181B] flex items-center justify-center shrink-0">
            <MapPin class="w-4 h-4 text-white" stroke-width="2" />
          </div>
          <span class="text-lg font-semibold text-[#18181B]">
            KerjaIn
          </span>
        </div>

        <div class="space-y-1.5">
          <h1 class="text-xl font-semibold tracking-tight text-[#111827]">
            Verifikasi Email Anda
          </h1>
          <p class="text-sm font-normal text-[#6B7280] leading-relaxed break-words">
            Kode 6 digit telah dikirim ke <span class="font-medium text-[#111827]">{{ targetEmail }}</span>
          </p>
        </div>

        <form class="space-y-5" @submit.prevent="handleVerify">
          <div>
            <label class="block text-sm font-medium text-[#111827] mb-2">
              Kode Verifikasi OTP
            </label>
            <div
              class="flex items-center justify-between gap-2"
              @paste="handlePaste"
            >
              <input
                v-for="(digit, idx) in otpDigits"
                :key="idx"
                :ref="el => setInputRef(el, idx)"
                :value="digit"
                type="text"
                inputmode="numeric"
                maxlength="1"
                autocomplete="one-time-code"
                :aria-label="`Digit OTP ke-${idx + 1}`"
                class="w-11 h-12 sm:w-12 sm:h-12 text-center text-base font-semibold tabular-nums rounded-lg border border-[#E4E4E7] bg-white text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                @input="handleInput(idx, $event)"
                @keydown="handleKeydown(idx, $event)"
              >
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="text-[#6B7280]">Tidak menerima kode?</span>
            <button
              type="button"
              class="min-h-[44px] px-2 font-medium tabular-nums transition-colors"
              :class="secondsLeft > 0 ? 'text-[#6B7280] cursor-default' : 'text-[#18181B] hover:underline'"
              :disabled="secondsLeft > 0"
              @click="handleResend"
            >
              {{ secondsLeft > 0 ? `Kirim ulang kode (${formattedTimer})` : 'Kirim ulang kode' }}
            </button>
          </div>

          <button
            type="submit"
            class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white font-medium text-sm transition-colors"
          >
            Verifikasi & Lanjut
          </button>
        </form>

        <div class="pt-2 text-center">
          <NuxtLink
            to="/beranda"
            @click="markGuideSeen"
            class="inline-flex items-center justify-center min-h-[44px] px-3 text-xs font-medium text-[#6B7280] hover:text-[#18181B] transition-colors"
          >
            Masuk ke Beranda (Mode Pratinjau)
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
