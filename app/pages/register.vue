<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff, MapPin } from 'lucide-vue-next'

const router = useRouter()

const fullName = ref('')
const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

function handleRegister() {
  router.push('/verifikasi-otp')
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
          Satu akun untuk mencari kerja atau menawarkan pekerjaan.
        </h2>
        <div class="rounded-lg border border-[#27272A] bg-[#27272A]/50 p-4 space-y-2">
          <div class="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>PASPOR KERJA DIGITAL</span>
            <span class="text-[#D95D24] font-medium">TERVERIFIKASI</span>
          </div>
          <p class="text-sm font-semibold text-white">
            Rekap penghasilan &amp; rating warga otomatis
          </p>
          <p class="text-xs text-[#D4D4D8]">
            Atur keahlian, radius 1–10 km, dan mulai ambil kerja harian.
          </p>
        </div>
      </div>

      <div class="text-xs font-normal text-[#A1A1AA]">
        © 2026 KerjaIn
      </div>
    </section>

    <!-- Sisi Kanan: Form Register Bersih -->
    <section class="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-white min-h-[100dvh]">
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
            Buat Akun Baru
          </h1>
          <p class="text-sm font-normal text-[#6B7280]">
            Isi data akun berikut untuk mulai menggunakan KerjaIn.
          </p>
        </div>

        <form class="space-y-4" @submit.prevent="handleRegister">
          <div>
            <label for="reg-fullname" class="block text-sm font-medium text-[#111827] mb-1.5">
              Nama Lengkap
            </label>
            <input
              id="reg-fullname"
              v-model="fullName"
              type="text"
              autocomplete="name"
              placeholder="Contoh: Budi Santoso"
              class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
            >
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="reg-username" class="block text-sm font-medium text-[#111827] mb-1.5">
                Username
              </label>
              <input
                id="reg-username"
                v-model="username"
                type="text"
                autocomplete="username"
                placeholder="budisantoso"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
              >
            </div>

            <div>
              <label for="reg-email" class="block text-sm font-medium text-[#111827] mb-1.5">
                Email
              </label>
              <input
                id="reg-email"
                v-model="email"
                type="email"
                autocomplete="email"
                placeholder="nama@gmail.com"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
              >
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="reg-password" class="block text-sm font-medium text-[#111827] mb-1.5">
                Password
              </label>
              <div class="relative">
                <input
                  id="reg-password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Minimal 8 karakter"
                  class="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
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

            <div>
              <label for="reg-confirm-password" class="block text-sm font-medium text-[#111827] mb-1.5">
                Konfirmasi Password
              </label>
              <div class="relative">
                <input
                  id="reg-confirm-password"
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Ulangi password"
                  class="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                >
                <button
                  type="button"
                  class="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] absolute right-0 top-1/2 -translate-y-1/2"
                  :aria-label="showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white font-medium text-sm transition-colors"
          >
            Daftar
          </button>
        </form>

        <p class="text-center text-xs font-normal text-[#6B7280]">
          Sudah punya akun?
          <NuxtLink
            to="/login"
            class="font-medium text-[#18181B] hover:underline"
          >
            Masuk
          </NuxtLink>
        </p>

        <div class="text-center pt-1 border-t border-[#E4E4E7]">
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
