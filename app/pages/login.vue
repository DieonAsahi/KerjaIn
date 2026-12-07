<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff, MapPin } from 'lucide-vue-next'

const router = useRouter()

const identifier = ref('')
const password = ref('')
const showPassword = ref(false)

function resolvePostLoginRoute() {
  markGuideSeen()
  const isOnboardingDone =
    import.meta.client && localStorage.getItem('kerjain_onboarding_done') === 'true'
  router.push(isOnboardingDone ? '/beranda' : '/onboarding-profil')
}

function handleLogin() {
  resolvePostLoginRoute()
}

function handleGoogleLogin() {
  resolvePostLoginRoute()
}

function markGuideSeen() {
  if (import.meta.client) {
    localStorage.setItem('kerjain_guide_seen', 'true')
  }
}
</script>

<template>
  <div class="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-white">
    <!-- Sisi Kiri: Panel Gelap Industrial Craft (Desktop) -->
    <section class="hidden lg:flex lg:col-span-5 lg:flex-col lg:justify-between bg-[#18181B] text-white min-h-[100dvh] p-10 xl:p-12 border-r border-[#27272A]">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-lg bg-[#D95D24] flex items-center justify-center shrink-0">
          <MapPin class="w-5 h-5 text-white" stroke-width="2" />
        </div>
        <span class="text-lg font-semibold tracking-tight text-white">
          KerjaIn
        </span>
      </div>

      <div class="space-y-6 max-w-md">
        <h2 class="text-2xl font-semibold leading-snug text-white">
          Pekerjaan harian terdekat, langsung dari sekitar Anda.
        </h2>
        <div class="rounded-lg border border-[#27272A] bg-[#27272A]/50 p-4 space-y-2">
          <div class="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>UPAH TRANSPARAN</span>
            <span class="text-[#D95D24] font-medium">TANPA POTONGAN</span>
          </div>
          <p class="text-sm font-semibold text-white">
            Rp 150.000/hari · Radius 2 km
          </p>
          <p class="text-xs text-[#D4D4D8]">
            Kesepakatan terkunci dengan PIN kehadiran 4-digit di lokasi.
          </p>
        </div>
      </div>

      <div class="text-xs font-normal text-[#A1A1AA]">
        © 2026 KerjaIn
      </div>
    </section>

    <!-- Sisi Kanan: Form Bersih -->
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
            Masuk ke KerjaIn
          </h1>
          <p class="text-sm font-normal text-[#6B7280]">
            Masukkan email atau username Anda untuk melanjutkan.
          </p>
        </div>

        <form class="space-y-4" @submit.prevent="handleLogin">
          <div>
            <label for="login-identifier" class="block text-sm font-medium text-[#111827] mb-1.5">
              Email atau Username
            </label>
            <input
              id="login-identifier"
              v-model="identifier"
              type="text"
              autocomplete="username"
              placeholder="budi.santoso@gmail.com"
              class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
            >
          </div>

          <div>
            <label for="login-password" class="block text-sm font-medium text-[#111827] mb-1.5">
              Password
            </label>
            <div class="relative">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Masukkan password"
                class="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
              >
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] absolute right-0 top-1/2 -translate-y-1/2"
                :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white font-medium text-sm transition-colors"
          >
            Masuk
          </button>
        </form>

        <!-- Pemisah Garis Tipis -->
        <div class="relative flex items-center">
          <div class="flex-grow border-t border-[#E4E4E7]" />
          <span class="px-3 text-xs font-normal text-[#6B7280]">atau</span>
          <div class="flex-grow border-t border-[#E4E4E7]" />
        </div>

        <!-- Tombol Google -->
        <button
          type="button"
          class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-white border border-[#E4E4E7] hover:bg-[#F5F4F0] text-[#111827] font-medium text-sm flex items-center justify-center gap-2.5 transition-colors"
          @click="handleGoogleLogin"
        >
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.21-2.27H12v4.51h6.44c-.28 1.48-1.12 2.74-2.38 3.58v2.97h3.85c2.25-2.07 3.58-5.12 3.58-8.79Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.85-2.97c-1.07.72-2.44 1.15-4.09 1.15-3.14 0-5.8-2.12-6.75-4.97H1.28v3.07C3.25 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.25 14.3c-.24-.72-.38-1.49-.38-2.3s.14-1.58.38-2.3V6.63H1.28A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.28 5.37l3.97-3.07Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.73c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.31 0 3.25 2.7 1.28 6.63l3.97 3.07c.95-2.85 3.61-4.97 6.75-4.97Z"
            />
          </svg>
          <span>Masuk dengan Google</span>
        </button>

        <p class="text-center text-xs font-normal text-[#6B7280]">
          Belum punya akun?
          <NuxtLink
            to="/register"
            class="font-medium text-[#18181B] hover:underline"
          >
            Daftar sekarang
          </NuxtLink>
        </p>

        <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 border-t border-[#E4E4E7]">
          <NuxtLink
            to="/welcome"
            class="inline-flex items-center min-h-[44px] px-2 text-xs font-medium text-[#6B7280] hover:text-[#18181B] transition-colors"
          >
            Lihat Panduan Awal
          </NuxtLink>
          <NuxtLink
            to="/beranda"
            @click="markGuideSeen"
            class="inline-flex items-center min-h-[44px] px-2 text-xs font-medium text-[#18181B] hover:underline transition-colors"
          >
            Masuk Tanpa Login (Pratinjau)
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
