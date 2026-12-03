<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  KeyRound,
  Mail,
  MapPin,
  ShieldCheck,
  UserPlus,
} from 'lucide-vue-next'

const router = useRouter()
const {
  currentUser,
  isProfileComplete,
  initPersistedState,
  loginOrRegister,
} = useKerjaInState()

const authTab = ref<'login' | 'register'>('login')
const step = ref<'email' | 'otp'>('email')
const nameInput = ref('')
const emailInput = ref('budi.santoso@gmail.com')
const otpCode = ref('')
const errorMessage = ref('')

onMounted(() => {
  initPersistedState()
  if (currentUser.value.isLoggedIn) {
    router.replace(isProfileComplete.value ? '/' : '/onboarding-profil')
  }
})

function switchTab(tab: 'login' | 'register') {
  authTab.value = tab
  step.value = 'email'
  errorMessage.value = ''
}

function sendOtpStep() {
  if (authTab.value === 'register' && nameInput.value.trim().length < 3) {
    errorMessage.value = 'Nama lengkap minimal 3 karakter untuk pendaftaran akun baru.'
    return
  }
  if (!emailInput.value.includes('@') || emailInput.value.trim().length < 5) {
    errorMessage.value = 'Masukkan alamat email Gmail yang valid.'
    return
  }
  errorMessage.value = ''
  otpCode.value = '482910'
  step.value = 'otp'
}

function quickGoogleAction() {
  if (!emailInput.value.includes('@')) {
    emailInput.value = 'budi.santoso@gmail.com'
  }
  if (authTab.value === 'register' && !nameInput.value.trim()) {
    nameInput.value = 'Budi Santoso'
  }
  otpCode.value = '482910'
  errorMessage.value = ''
  step.value = 'otp'
}

function completeAuth() {
  if (otpCode.value.trim().length < 4) {
    errorMessage.value = 'Masukkan kode OTP 6 digit dari email Anda.'
    return
  }

  loginOrRegister({
    mode: authTab.value,
    name: nameInput.value,
    email: emailInput.value,
  })

  if (isProfileComplete.value) {
    router.push('/')
  } else {
    router.push('/onboarding-profil')
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#F6F5F1] flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
    <div class="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      <!-- Kolom Kiri: Branding & Ringkasan Ekosistem KerjaIn -->
      <section class="lg:col-span-6 space-y-6">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-[#0F5C54] flex items-center justify-center shrink-0">
            <MapPin class="w-6 h-6 text-[#F6F5F1]" stroke-width="2.2" />
          </div>
          <div>
            <div class="text-2xl font-semibold text-[#0F5C54] leading-tight">
              KerjaIn
            </div>
            <p class="text-xs font-normal text-[#5C5850]">
              Platform pencocokan pekerja harian terdekat
            </p>
          </div>
        </div>

        <div class="space-y-3">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] text-xs font-medium">
            <ShieldCheck class="w-4 h-4" />
            Satu Akun untuk Cari & Tawarkan Kerja
          </span>
          <h1 class="text-2xl sm:text-3xl font-semibold text-[#1C1B18] leading-snug">
            Kerja Harian Terdekat, Upah Jelas, Kesepakatan Aman
          </h1>
          <p class="text-sm font-normal text-[#5C5850] leading-relaxed">
            Hubungkan warga dan pelaku usaha dengan tenaga harian terpercaya di sekitar kelurahan Anda secara cepat dan transparan.
          </p>
        </div>

        <!-- Ringkasan Ekosistem -->
        <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
          <div class="rounded-2xl bg-white border border-[#E5E2DC] p-4 flex items-start gap-3">
            <div class="w-9 h-9 rounded-xl bg-[#EDF5F4] text-[#0F5C54] flex items-center justify-center shrink-0">
              <MapPin class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-xs font-semibold text-[#1C1B18]">
                Radius Spasial & Upah Bersih
              </h2>
              <p class="text-xs font-normal text-[#5C5850] mt-0.5">
                Lihat jarak riil dan estimasi upah wajar sebelum menerima pekerjaan.
              </p>
            </div>
          </div>

          <div class="rounded-2xl bg-white border border-[#E5E2DC] p-4 flex items-start gap-3">
            <div class="w-9 h-9 rounded-xl bg-[#FDF3EE] text-[#C85A32] flex items-center justify-center shrink-0">
              <FileText class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-xs font-semibold text-[#1C1B18]">
                Kartu Kesepakatan Digital
              </h2>
              <p class="text-xs font-normal text-[#5C5850] mt-0.5">
                Alamat lengkap & nomor WhatsApp hanya terbuka setelah kesepakatan terkunci.
              </p>
            </div>
          </div>

          <div class="rounded-2xl bg-white border border-[#E5E2DC] p-4 flex items-start gap-3">
            <div class="w-9 h-9 rounded-xl bg-[#EDF5F4] text-[#0F5C54] flex items-center justify-center shrink-0">
              <ShieldCheck class="w-4 h-4" />
            </div>
            <div>
              <h2 class="text-xs font-semibold text-[#1C1B18]">
                KTP Terverifikasi & Rekam Jejak
              </h2>
              <p class="text-xs font-normal text-[#5C5850] mt-0.5">
                Tag apresiasi warga dan rating kerja menggantikan CV kertas.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Kolom Kanan: Form Masuk & Daftar Baru -->
      <section class="lg:col-span-6">
        <div class="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-7 space-y-5">
          <!-- Tab Masuk / Daftar Baru -->
          <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F6F5F1] border border-[#E5E2DC]">
            <button
              type="button"
              class="min-h-[44px] rounded-lg text-xs sm:text-sm font-medium transition-colors"
              :class="
                authTab === 'login'
                  ? 'bg-[#0F5C54] text-white'
                  : 'text-[#5C5850] hover:text-[#1C1B18]'
              "
              @click="switchTab('login')"
            >
              Masuk
            </button>
            <button
              type="button"
              class="min-h-[44px] rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-1.5"
              :class="
                authTab === 'register'
                  ? 'bg-[#0F5C54] text-white'
                  : 'text-[#5C5850] hover:text-[#1C1B18]'
              "
              @click="switchTab('register')"
            >
              <UserPlus class="w-4 h-4 shrink-0" />
              <span>Daftar Baru</span>
            </button>
          </div>

          <div>
            <h2 class="text-lg font-semibold text-[#1C1B18]">
              {{
                step === 'email'
                  ? authTab === 'login'
                    ? 'Masuk ke Akun KerjaIn'
                    : 'Buat Akun Baru KerjaIn'
                  : 'Masukkan Kode OTP Email'
              }}
            </h2>
            <p class="text-xs font-normal text-[#5C5850] mt-1">
              {{
                step === 'email'
                  ? 'Gunakan akun Google (Gmail) atau email aktif. Setelah masuk, Anda akan diminta melengkapi identitas profil.'
                  : 'Kami telah mengirimkan kode verifikasi 6 digit ke alamat email Anda.'
              }}
            </p>
          </div>

          <div
            v-if="errorMessage"
            class="rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] px-3.5 py-2.5 text-xs font-medium text-[#C85A32]"
          >
            {{ errorMessage }}
          </div>

          <!-- Langkah 1: Email / Akun Google -->
          <div v-if="step === 'email'" class="space-y-4">
            <div v-if="authTab === 'register'">
              <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                Nama Lengkap (Sesuai KTP)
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
                Alamat Email / Gmail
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
              <span>{{ authTab === 'login' ? 'Kirim Kode OTP Masuk' : 'Daftar & Kirim Kode OTP' }}</span>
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
              @click="quickGoogleAction"
            >
              <span class="w-5 h-5 rounded-full bg-[#FDF3EE] border border-[#F0BEA7] text-[#C85A32] text-xs font-semibold flex items-center justify-center">
                G
              </span>
              <span>
                {{ authTab === 'login' ? 'Masuk Cepat dengan Google (Gmail)' : 'Daftar Cepat dengan Google (Gmail)' }}
              </span>
            </button>
          </div>

          <!-- Langkah 2: Verifikasi OTP -->
          <div v-else class="space-y-4">
            <div class="rounded-xl bg-[#EDF5F4] border border-[#AED4CE] px-3.5 py-2 flex items-center justify-between gap-2">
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
                  class="min-h-[44px] px-2 text-xs font-medium text-[#C85A32] underline"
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

            <button
              type="button"
              class="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
              @click="completeAuth"
            >
              <CheckCircle2 class="w-4 h-4" />
              <span>Verifikasi & Lanjut Lengkapi Profil</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
