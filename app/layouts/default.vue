<script setup lang="ts">
import { computed, onMounted } from 'vue'
import {
  CheckCircle2,
  ClipboardCheck,
  Home,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  ShieldAlert,
  User,
  X,
} from 'lucide-vue-next'
import { AREA_PRESETS, type AreaPreset } from '~/composables/useKerjaInState'

const route = useRoute()
const router = useRouter()

const {
  currentUser,
  gpsActive,
  userMode,
  activeDealsBadgeCount,
  totalUnreadChats,
  feedbackBanner,
  isQuickSwitchOpen,
  clearFeedback,
  openCreateJobModal,
  updateBaseLocation,
  initPersistedState,
  logoutUser,
} = useKerjaInState()

const isLoginPage = computed(() => route.path === '/login')
const isOnboardingPage = computed(() => route.path === '/onboarding-profil')
const showFullNav = computed(() => !isLoginPage.value && !isOnboardingPage.value)

onMounted(() => {
  initPersistedState()
})

function isRouteActive(path: string): boolean {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

function selectAreaQuickly(preset: AreaPreset) {
  updateBaseLocation(
    preset.label,
    `Sekitar ${preset.label} (Titik GPS Akurat)`,
    preset.coordinates,
  )
  isQuickSwitchOpen.value = false
}

function handleQuickLogout() {
  logoutUser()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-[#F6F5F1] text-[#1C1B18] flex flex-col font-sans">
    <!-- Top Header Web Penuh (Desktop & Mobile) -->
    <header
      v-if="showFullNav"
      class="sticky top-0 z-30 bg-white border-b border-[#E5E2DC]"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <!-- Kiri: Logo KerjaIn + Badge Mode -->
        <div class="flex items-center gap-2.5 shrink-0">
          <NuxtLink
            to="/"
            class="w-10 h-10 rounded-xl bg-[#0F5C54] flex items-center justify-center shrink-0"
            aria-label="Beranda KerjaIn"
          >
            <MapPin class="w-5 h-5 text-[#F6F5F1]" stroke-width="2.2" />
          </NuxtLink>

          <div>
            <div class="flex items-center gap-2">
              <NuxtLink
                to="/"
                class="text-lg font-semibold tracking-tight text-[#0F5C54] leading-none"
              >
                KerjaIn
              </NuxtLink>
              <span
                class="hidden sm:inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full border"
                :class="
                  userMode === 'pekerja'
                    ? 'bg-[#EDF5F4] text-[#0F5C54] border-[#AED4CE]'
                    : 'bg-[#FDF3EE] text-[#C85A32] border-[#F0BEA7]'
                "
              >
                {{ userMode === 'pekerja' ? 'Cari Kerja' : 'Pemberi Kerja' }}
              </span>
            </div>

            <!-- Lokasi Ringkas di Mobile (< md) -->
            <button
              type="button"
              class="md:hidden flex items-center gap-1 text-left text-[11px] text-[#5C5850] min-h-[44px] py-1 -my-2 max-w-[165px]"
              aria-label="Ubah lokasi kelurahan"
              @click="isQuickSwitchOpen = true"
            >
              <span
                class="w-2 h-2 rounded-full shrink-0"
                :class="gpsActive ? 'bg-[#0F5C54]' : 'bg-[#C85A32]'"
              />
              <span class="truncate font-medium text-[#1C1B18]">
                {{ currentUser.areaLabel }}
              </span>
            </button>
          </div>
        </div>

        <!-- Tengah: Menu Navigasi Horizontal Desktop (md ke atas) -->
        <nav
          aria-label="Navigasi Web Utama"
          class="hidden md:flex items-center gap-1"
        >
          <NuxtLink
            to="/"
            class="min-h-[44px] px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            :class="
              isRouteActive('/')
                ? 'bg-[#EDF5F4] text-[#0F5C54] font-semibold'
                : 'text-[#5C5850] hover:bg-[#F6F5F1] hover:text-[#1C1B18]'
            "
          >
            <Home class="w-4 h-4 shrink-0" />
            <span>Beranda / Cari Kerja</span>
          </NuxtLink>

          <NuxtLink
            to="/aktivitas"
            class="min-h-[44px] px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            :class="
              isRouteActive('/aktivitas')
                ? 'bg-[#EDF5F4] text-[#0F5C54] font-semibold'
                : 'text-[#5C5850] hover:bg-[#F6F5F1] hover:text-[#1C1B18]'
            "
          >
            <ClipboardCheck class="w-4 h-4 shrink-0" />
            <span>Aktivitas & Deal</span>
            <span
              v-if="activeDealsBadgeCount > 0"
              class="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#C85A32] text-white text-[11px] font-medium inline-flex items-center justify-center"
            >
              {{ activeDealsBadgeCount }}
            </span>
          </NuxtLink>

          <NuxtLink
            to="/obrolan"
            class="min-h-[44px] px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            :class="
              isRouteActive('/obrolan')
                ? 'bg-[#EDF5F4] text-[#0F5C54] font-semibold'
                : 'text-[#5C5850] hover:bg-[#F6F5F1] hover:text-[#1C1B18]'
            "
          >
            <MessageCircle class="w-4 h-4 shrink-0" />
            <span>Obrolan</span>
            <span
              v-if="totalUnreadChats > 0"
              class="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#C85A32] text-white text-[11px] font-medium inline-flex items-center justify-center"
            >
              {{ totalUnreadChats }}
            </span>
          </NuxtLink>

          <NuxtLink
            to="/profil"
            class="min-h-[44px] px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            :class="
              isRouteActive('/profil')
                ? 'bg-[#EDF5F4] text-[#0F5C54] font-semibold'
                : 'text-[#5C5850] hover:bg-[#F6F5F1] hover:text-[#1C1B18]'
            "
          >
            <User class="w-4 h-4 shrink-0" />
            <span>Profil</span>
          </NuxtLink>

          <NuxtLink
            v-if="currentUser.isAdmin"
            to="/admin"
            class="min-h-[44px] px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            :class="
              isRouteActive('/admin')
                ? 'bg-[#FDF3EE] text-[#C85A32] font-semibold'
                : 'text-[#C85A32] hover:bg-[#FDF3EE]'
            "
          >
            <ShieldAlert class="w-4 h-4 shrink-0" />
            <span>Panel Admin</span>
          </NuxtLink>
        </nav>

        <!-- Kanan: Lokasi Aktif (Desktop) + Tombol CTA Tawarkan Kerja -->
        <div class="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            class="hidden lg:flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border border-[#E5E2DC] bg-[#F6F5F1] hover:bg-[#EDF5F4] text-xs font-medium text-[#1C1B18] transition-colors"
            aria-label="Ubah titik lokasi acuan"
            @click="isQuickSwitchOpen = true"
          >
            <span
              class="w-2 h-2 rounded-full shrink-0"
              :class="gpsActive ? 'bg-[#0F5C54]' : 'bg-[#C85A32]'"
            />
            <span class="text-[#0F5C54]">GPS Aktif</span>
            <span class="text-[#D6D1C7]">•</span>
            <span class="max-w-[150px] truncate">{{ currentUser.areaLabel }}</span>
          </button>

          <button
            type="button"
            class="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 shrink-0 transition-colors"
            @click="openCreateJobModal"
          >
            <Plus class="w-4 h-4 shrink-0" stroke-width="2.2" />
            <span>Tawarkan Kerja</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Header Minimal Khusus Halaman Onboarding Profil -->
    <header
      v-else-if="isOnboardingPage"
      class="bg-white border-b border-[#E5E2DC]"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div class="w-10 h-10 rounded-xl bg-[#0F5C54] flex items-center justify-center shrink-0">
            <MapPin class="w-5 h-5 text-[#F6F5F1]" stroke-width="2.2" />
          </div>
          <div>
            <div class="text-lg font-semibold text-[#0F5C54] leading-none">
              KerjaIn
            </div>
            <div class="text-[11px] font-normal text-[#5C5850] mt-0.5">
              Pendaftaran Identitas Wajib
            </div>
          </div>
        </div>

        <button
          type="button"
          class="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#FDF3EE] text-[#C85A32] text-xs font-medium inline-flex items-center gap-1.5"
          @click="handleQuickLogout"
        >
          <LogOut class="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </header>

    <!-- Banner Umpan Balik Global -->
    <div
      v-if="feedbackBanner && !isLoginPage"
      class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4"
    >
      <div
        role="status"
        class="rounded-2xl px-4 py-3 border flex items-center justify-between gap-3"
        :class="
          feedbackBanner.tone === 'warning'
            ? 'bg-[#FDF3EE] border-[#F0BEA7] text-[#1C1B18]'
            : feedbackBanner.tone === 'success'
              ? 'bg-[#EDF5F4] border-[#AED4CE] text-[#1C1B18]'
              : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
        "
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <CheckCircle2
            class="w-4 h-4 shrink-0"
            :class="feedbackBanner.tone === 'warning' ? 'text-[#C85A32]' : 'text-[#0F5C54]'"
          />
          <p class="text-xs sm:text-sm font-medium leading-relaxed">
            {{ feedbackBanner.message }}
          </p>
        </div>
        <button
          type="button"
          class="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-black/5 shrink-0"
          aria-label="Tutup pesan"
          @click="clearFeedback"
        >
          <X class="w-4 h-4 text-[#5C5850]" />
        </button>
      </div>
    </div>

    <!-- Konten Halaman Utama -->
    <main
      class="flex-1 w-full"
      :class="showFullNav ? 'pb-24 md:pb-10' : ''"
    >
      <slot />
    </main>

    <!-- Bottom Navigation Bar (Hanya tampil di layar Mobile < 768px) -->
    <nav
      v-if="showFullNav"
      aria-label="Navigasi Mobile"
      class="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E5E2DC] px-2 pt-1.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
    >
      <div class="grid grid-cols-4 gap-1 max-w-md mx-auto">
        <NuxtLink
          to="/"
          class="min-h-[50px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors"
          :class="
            isRouteActive('/')
              ? 'text-[#0F5C54] bg-[#EDF5F4] font-semibold'
              : 'text-[#5C5850] hover:bg-[#F6F5F1] font-medium'
          "
        >
          <Home class="w-5 h-5" :stroke-width="isRouteActive('/') ? 2.2 : 1.8" />
          <span class="text-[11px] leading-tight">Beranda</span>
        </NuxtLink>

        <NuxtLink
          to="/aktivitas"
          class="relative min-h-[50px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors"
          :class="
            isRouteActive('/aktivitas')
              ? 'text-[#0F5C54] bg-[#EDF5F4] font-semibold'
              : 'text-[#5C5850] hover:bg-[#F6F5F1] font-medium'
          "
        >
          <div class="relative">
            <ClipboardCheck class="w-5 h-5" :stroke-width="isRouteActive('/aktivitas') ? 2.2 : 1.8" />
            <span
              v-if="activeDealsBadgeCount > 0"
              class="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C85A32] text-white text-[10px] font-medium flex items-center justify-center"
            >
              {{ activeDealsBadgeCount }}
            </span>
          </div>
          <span class="text-[11px] leading-tight">Aktivitas</span>
        </NuxtLink>

        <NuxtLink
          to="/obrolan"
          class="relative min-h-[50px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors"
          :class="
            isRouteActive('/obrolan')
              ? 'text-[#0F5C54] bg-[#EDF5F4] font-semibold'
              : 'text-[#5C5850] hover:bg-[#F6F5F1] font-medium'
          "
        >
          <div class="relative">
            <MessageCircle class="w-5 h-5" :stroke-width="isRouteActive('/obrolan') ? 2.2 : 1.8" />
            <span
              v-if="totalUnreadChats > 0"
              class="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C85A32] text-white text-[10px] font-medium flex items-center justify-center"
            >
              {{ totalUnreadChats }}
            </span>
          </div>
          <span class="text-[11px] leading-tight">Obrolan</span>
        </NuxtLink>

        <NuxtLink
          to="/profil"
          class="min-h-[50px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors"
          :class="
            isRouteActive('/profil') || isRouteActive('/admin')
              ? 'text-[#0F5C54] bg-[#EDF5F4] font-semibold'
              : 'text-[#5C5850] hover:bg-[#F6F5F1] font-medium'
          "
        >
          <User class="w-5 h-5" :stroke-width="isRouteActive('/profil') || isRouteActive('/admin') ? 2.2 : 1.8" />
          <span class="text-[11px] leading-tight">Profil</span>
        </NuxtLink>
      </div>
    </nav>

    <!-- Modal Switch Lokasi (Centered Dialog di Desktop, Bottom Sheet di Mobile) -->
    <Teleport to="body">
      <div
        v-if="isQuickSwitchOpen"
        class="fixed inset-0 z-50 bg-[#1C1B18]/50 flex items-end md:items-center justify-center md:p-4"
        role="dialog"
        aria-modal="true"
        @click.self="isQuickSwitchOpen = false"
      >
        <div class="w-full md:max-w-lg bg-white rounded-t-2xl md:rounded-2xl md:my-auto border border-[#E5E2DC] px-5 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] md:pb-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-[#1C1B18]">
                Pilih Titik Lokasi Acuan
              </h2>
              <p class="text-xs font-normal text-[#5C5850] mt-0.5">
                Jarak semua lowongan akan dihitung ulang dari kelurahan pilihan Anda.
              </p>
            </div>
            <button
              type="button"
              class="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-[#F6F5F1]"
              aria-label="Tutup"
              @click="isQuickSwitchOpen = false"
            >
              <X class="w-5 h-5 text-[#5C5850]" />
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="preset in AREA_PRESETS"
              :key="preset.label"
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors"
              :class="
                currentUser.areaLabel === preset.label
                  ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                  : 'bg-white border-[#E5E2DC] text-[#1C1B18] hover:bg-[#F6F5F1]'
              "
              @click="selectAreaQuickly(preset)"
            >
              {{ preset.label }}
            </button>
          </div>

          <NuxtLink
            to="/onboarding-profil"
            class="w-full min-h-[44px] rounded-xl border border-[#0F5C54] text-[#0F5C54] font-medium text-xs flex items-center justify-center hover:bg-[#EDF5F4]"
            @click="isQuickSwitchOpen = false"
          >
            Ubah Alamat Lengkap & Profil Identitas
          </NuxtLink>
        </div>
      </div>
    </Teleport>

    <!-- Modal Global -->
    <WorkerSplashModal />
    <CreateJobModal />
  </div>
</template>
