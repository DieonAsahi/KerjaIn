<script setup lang="ts">
import { ref } from 'vue'
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  MapPin,
  ShieldCheck,
} from 'lucide-vue-next'
import { AREA_PRESETS, type AreaPreset } from '~/composables/useKerjaInState'

const router = useRouter()
const { currentUser, loginWithGoogleOtp } = useKerjaInState()

const step = ref<'email' | 'otp_location'>('email')
const nameInput = ref(currentUser.value.name)
const emailInput = ref(currentUser.value.email)
const otpCode = ref('')
const selectedPreset = ref<AreaPreset>(
  AREA_PRESETS.find(a => a.label === currentUser.value.areaLabel) || AREA_PRESETS[0]!,
)
const manualAddress = ref(currentUser.value.exactAddress)
const errorMessage = ref('')

function sendOtpStep() {
  if (!nameInput.value.trim()) {
    errorMessage.value = 'Nama lengkap sesuai KTP wajib diisi.'
    return
  }
  if (!emailInput.value.includes('@')) {
    errorMessage.value = 'Masukkan alamat email Gmail yang valid.'
    return
  }
  errorMessage.value = ''
  otpCode.value = '482910'
  step.value = 'otp_location'
}

function quickGoogleLogin() {
  nameInput.value = nameInput.value.trim() || 'Budi Santoso'
  emailInput.value = emailInput.value.trim() || 'budi.santoso@gmail.com'
  otpCode.value = '482910'
  errorMessage.value = ''
  step.value = 'otp_location'
}

function completeLogin() {
  if (otpCode.value.trim().length < 4) {
    errorMessage.value = 'Masukkan kode OTP 6 digit dari email Anda.'
    return
  }
  if (!manualAddress.value.trim()) {
    errorMessage.value = 'Tuliskan alamat atau patokan tempat tinggal Anda.'
    return
  }

  loginWithGoogleOtp({
    name: nameInput.value,
    email: emailInput.value,
    areaLabel: selectedPreset.value.label,
    exactAddress: manualAddress.value.trim(),
    coordinates: selectedPreset.value.coordinates,
  })
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen bg-[#F6F5F1] px-4 py-6 flex flex-col justify-between">
    <div class="space-y-5">
      <!-- Identitas Brand -->
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-[#0F5C54] flex items-center justify-center shrink-0">
          <MapPin class="w-6 h-6 text-[#F6F5F1]" stroke-width="2.2" />
        </div>
        <div>
          <h1 class="text-xl font-semibold text-[#0F5C54] leading-tight">
            KerjaIn
          </h1>
          <p class="text-xs font-normal text-[#5C5850]">
            Kerja harian terdekat, aman & transparan
          </p>
        </div>
      </div>

      <!-- Kartu Masuk -->
      <div class="bg-white rounded-2xl border border-[#E5E2DC] p-5 space-y-4">
        <div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] text-[11px] font-medium">
            <ShieldCheck class="w-3.5 h-3.5" />
            Satu Akun untuk Cari & Tawarkan Kerja
          </span>
          <h2 class="text-lg font-semibold text-[#1C1B18] mt-2.5 leading-snug">
            {{ step === 'email' ? 'Masuk dengan Akun Google' : 'Verifikasi OTP & Titik Lokasi' }}
          </h2>
          <p class="text-xs font-normal text-[#5C5850] mt-1">
            {{
              step === 'email'
                ? 'Gunakan email Gmail Anda agar notifikasi kesepakatan kerja dan keamanan akun tetap terjaga.'
                : 'Kode OTP dikirim ke email Anda. Tentukan titik alamat acuan untuk menghitung jarak kerja.'
            }}
          </p>
        </div>

        <div
          v-if="errorMessage"
          class="rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] px-3.5 py-2.5 text-xs font-medium text-[#C85A32]"
        >
          {{ errorMessage }}
        </div>

        <!-- Langkah 1: Akun Gmail -->
        <div v-if="step === 'email'" class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Nama Lengkap
            </label>
            <input
              v-model="nameInput"
              type="text"
              placeholder="Contoh: Budi Santoso"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
            >
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Alamat Email Google (Gmail)
            </label>
            <div class="relative">
              <Mail class="w-4 h-4 text-[#5C5850] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                v-model="emailInput"
                type="email"
                placeholder="nama@gmail.com"
                class="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
              >
            </div>
          </div>

          <button
            type="button"
            class="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            @click="sendOtpStep"
          >
            <span>Kirim Kode OTP ke Gmail</span>
            <ArrowRight class="w-4 h-4" />
          </button>

          <div class="relative flex items-center py-1">
            <div class="flex-grow border-t border-[#E5E2DC]" />
            <span class="px-3 text-[11px] font-normal text-[#5C5850]">atau</span>
            <div class="flex-grow border-t border-[#E5E2DC]" />
          </div>

          <button
            type="button"
            class="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-white border border-[#E5E2DC] hover:bg-[#F6F5F1] text-[#1C1B18] font-medium text-sm flex items-center justify-center gap-2.5 transition-colors"
            @click="quickGoogleLogin"
          >
            <span class="w-5 h-5 rounded-full bg-[#FDF3EE] border border-[#F0BEA7] text-[#C85A32] text-xs font-semibold flex items-center justify-center">
              G
            </span>
            <span>Lanjut Cepat dengan Google</span>
          </button>
        </div>

        <!-- Langkah 2: OTP + Titik Lokasi Acuan -->
        <div v-else class="space-y-4">
          <div class="rounded-xl bg-[#EDF5F4] border border-[#AED4CE] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-[11px] font-normal text-[#5C5850]">Email terhubung</div>
              <div class="text-xs font-medium text-[#0F5C54] truncate">{{ emailInput }}</div>
            </div>
            <button
              type="button"
              class="min-h-[44px] px-3 rounded-lg text-xs font-medium text-[#0F5C54] underline"
              @click="step = 'email'"
            >
              Ganti
            </button>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="text-xs font-medium text-[#1C1B18]">
                Kode OTP Email (6 Digit)
              </label>
              <button
                type="button"
                class="text-[11px] font-medium text-[#C85A32] underline"
                @click="otpCode = '482910'"
              >
                Isi kode demo: 482910
              </button>
            </div>
            <div class="relative">
              <KeyRound class="w-4 h-4 text-[#5C5850] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                v-model="otpCode"
                type="text"
                inputmode="numeric"
                maxlength="6"
                placeholder="482910"
                class="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-semibold tracking-widest text-[#1C1B18]"
              >
            </div>
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Pilih Area / Kelurahan Acuan Utama
            </label>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="preset in AREA_PRESETS.slice(0, 6)"
                :key="preset.label"
                type="button"
                class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors"
                :class="
                  selectedPreset.label === preset.label
                    ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                    : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
                "
                @click="selectedPreset = preset"
              >
                {{ preset.label }}
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Alamat / Patokan Titik Jemput (Privat)
            </label>
            <textarea
              v-model="manualAddress"
              rows="2"
              placeholder="Contoh: Jl. Parangtritis Km 4.5, Gang Melati No. 12"
              class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
            />
          </div>

          <button
            type="button"
            class="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            @click="completeLogin"
          >
            <CheckCircle2 class="w-4 h-4" />
            <span>Simpan Lokasi & Masuk KerjaIn</span>
          </button>
        </div>
      </div>
    </div>

    <p class="text-center text-[11px] font-normal text-[#5C5850] pt-6">
      Alamat lengkap Anda tidak pernah tampil ke publik sebelum kesepakatan kerja terkunci.
    </p>
  </div>
</template>
