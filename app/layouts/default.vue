<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  CheckCircle2,
  ClipboardCheck,
  Home,
  MapPin,
  MessageCircle,
  Plus,
  User,
  X,
} from 'lucide-vue-next'
import { AREA_PRESETS, type AreaPreset } from '~/composables/useKerjaInState'

const route = useRoute()

const {
  currentUser,
  activeDealsBadgeCount,
  totalUnreadChats,
  feedbackBanner,
  isQuickSwitchOpen,
  clearFeedback,
  openCreateJobModal,
  updateBaseLocation,
  initPersistedState,
} = useKerjaInState()

const isStandaloneRoute = computed(
  () =>
    ['/', '/login', '/register', '/onboarding-profil', '/welcome', '/verifikasi-otp'].includes(route.path) ||
    route.path.startsWith('/paspor'),
)

const isOffline = ref(false)

function syncOnlineStatus() {
  if (typeof navigator !== 'undefined') {
    isOffline.value = !navigator.onLine
  }
}

onMounted(() => {
  initPersistedState()
  syncOnlineStatus()
  window.addEventListener('online', syncOnlineStatus)
  window.addEventListener('offline', syncOnlineStatus)

  if (!isStandaloneRoute.value) {
    try {
      if (localStorage.getItem('kerjain_guide_seen') !== 'true') {
        navigateTo('/welcome', { replace: true })
      }
    } catch {
      // Abaikan jika localStorage dibatasi
    }
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('online', syncOnlineStatus)
  window.removeEventListener('offline', syncOnlineStatus)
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
</script>

<template>
  <div class="min-h-screen bg-[#F8F8F6] text-[#111827] flex flex-col font-sans overflow-x-hidden">
    <SplashScreen v-if="!route.path.startsWith('/paspor') && route.path !== '/'" />

    <!-- Top Navigation Bar Web & Mobile -->
    <header
      v-if="!isStandaloneRoute"
      class="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB] print:hidden"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3">
        <!-- Kiri: Logo KerjaIn & Lokasi (Desktop) -->
        <div class="flex items-center gap-2.5 min-w-0">
          <NuxtLink
            to="/beranda"
            class="flex items-center gap-2 shrink-0 min-h-[44px]"
            aria-label="Beranda KerjaIn"
          >
            <div class="w-8 h-8 rounded-lg bg-[#0F5C54] flex items-center justify-center shrink-0">
              <MapPin class="w-4 h-4 text-white" stroke-width="2" />
            </div>
            <span class="text-base md:text-lg font-semibold tracking-tight text-[#0F5C54]">
              KerjaIn
            </span>
          </NuxtLink>

          <button
            type="button"
            class="hidden md:inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-1.5 rounded-lg text-xs font-normal text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6] transition-colors truncate"
            @click="isQuickSwitchOpen = true"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-[#0F5C54] shrink-0" />
            <span class="truncate">{{ currentUser.areaLabel }}</span>
          </button>
        </div>

        <!-- Tengah: Menu Teks Bersih Desktop (md ke atas) dengan Garis Bawah 2px -->
        <nav
          aria-label="Navigasi Web"
          class="hidden md:flex items-center gap-2 h-full"
        >
          <NuxtLink
            to="/beranda"
            class="h-full px-3 text-sm transition-colors inline-flex items-center border-b-2"
            :class="
              isRouteActive('/beranda')
                ? 'text-[#0F5C54] font-semibold border-[#0F5C54]'
                : 'text-[#6B7280] hover:text-[#111827] font-medium border-transparent'
            "
          >
            Beranda
          </NuxtLink>

          <NuxtLink
            to="/aktivitas"
            class="h-full px-3 text-sm transition-colors inline-flex items-center gap-1.5 border-b-2"
            :class="
              isRouteActive('/aktivitas')
                ? 'text-[#0F5C54] font-semibold border-[#0F5C54]'
                : 'text-[#6B7280] hover:text-[#111827] font-medium border-transparent'
            "
          >
            <span>Aktivitas</span>
            <span
              v-if="activeDealsBadgeCount > 0"
              class="text-xs font-medium text-[#0F5C54] tabular-nums"
            >
              ({{ activeDealsBadgeCount }})
            </span>
          </NuxtLink>

          <NuxtLink
            to="/obrolan"
            class="h-full px-3 text-sm transition-colors inline-flex items-center gap-1.5 border-b-2"
            :class="
              isRouteActive('/obrolan')
                ? 'text-[#0F5C54] font-semibold border-[#0F5C54]'
                : 'text-[#6B7280] hover:text-[#111827] font-medium border-transparent'
            "
          >
            <span>Obrolan</span>
            <span
              v-if="totalUnreadChats > 0"
              class="text-xs font-medium text-[#0F5C54] tabular-nums"
            >
              ({{ totalUnreadChats }})
            </span>
          </NuxtLink>

          <NuxtLink
            to="/profil"
            class="h-full px-3 text-sm transition-colors inline-flex items-center border-b-2"
            :class="
              isRouteActive('/profil') || isRouteActive('/admin')
                ? 'text-[#0F5C54] font-semibold border-[#0F5C54]'
                : 'text-[#6B7280] hover:text-[#111827] font-medium border-transparent'
            "
          >
            Profil
          </NuxtLink>
        </nav>

        <!-- Kanan Desktop: Masuk + CTA Tawarkan Kerja -->
        <div class="hidden md:flex items-center gap-3 shrink-0">
          <NuxtLink
            to="/login"
            class="min-h-[44px] px-3 text-xs font-medium text-[#6B7280] hover:text-[#111827] inline-flex items-center transition-colors"
          >
            Masuk
          </NuxtLink>
          <button
            type="button"
            class="min-h-[44px] px-4 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
            @click="openCreateJobModal"
          >
            <Plus class="w-4 h-4 shrink-0" stroke-width="2" />
            <span>Tawarkan Kerja</span>
          </button>
        </div>

        <!-- Kanan Mobile (< 768px): Lokasi Ringkas & Ikon + -->
        <div class="flex md:hidden items-center gap-1.5 min-w-0">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-lg text-xs font-normal text-[#6B7280] hover:bg-[#F8F8F6] truncate max-w-[160px]"
            @click="isQuickSwitchOpen = true"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-[#0F5C54] shrink-0" />
            <span class="truncate">{{ currentUser.areaLabel }}</span>
          </button>

          <button
            type="button"
            class="min-w-[44px] min-h-[44px] rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white flex items-center justify-center shrink-0 transition-colors"
            aria-label="Tawarkan Kerja"
            @click="openCreateJobModal"
          >
            <Plus class="w-5 h-5" stroke-width="2" />
          </button>
        </div>
      </div>
    </header>

    <!-- Indikator Offline PWA -->
    <div
      v-if="isOffline && !isStandaloneRoute"
      role="status"
      aria-live="polite"
      class="bg-[#111827] text-white text-xs py-2 px-4 text-center print:hidden"
    >
      Koneksi terputus — Anda sedang dalam mode offline. Kartu Kesepakatan Digital aktif tetap dapat dibaca.
    </div>

    <!-- Notifikasi Ringkas Jika Ada -->
    <div
      v-if="feedbackBanner && !isStandaloneRoute"
      class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4"
    >
      <div
        role="status"
        class="rounded-lg px-4 py-2.5 bg-white border border-[#E5E7EB] flex items-center justify-between gap-3"
      >
        <div class="flex items-center gap-2 min-w-0">
          <CheckCircle2 class="w-4 h-4 text-[#0F5C54] shrink-0" />
          <p class="text-xs sm:text-sm font-normal text-[#111827]">
            {{ feedbackBanner.message }}
          </p>
        </div>
        <button
          type="button"
          class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F8F8F6] shrink-0"
          aria-label="Tutup pemberitahuan"
          @click="clearFeedback"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Konten Halaman -->
    <main
      class="flex-1 w-full"
      :class="!isStandaloneRoute ? 'pb-24 md:pb-10' : ''"
    >
      <slot />
    </main>

    <!-- Bottom Navigation Bar (Mobile < 768px) -->
    <nav
      v-if="!isStandaloneRoute"
      aria-label="Navigasi Mobile"
      class="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#E5E7EB] px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] print:hidden"
    >
      <div class="grid grid-cols-4 gap-1 max-w-md mx-auto">
        <NuxtLink
          to="/beranda"
          class="relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 transition-colors"
          :class="
            isRouteActive('/beranda')
              ? 'text-[#0F5C54] font-semibold'
              : 'text-[#6B7280] font-medium'
          "
        >
          <span
            v-if="isRouteActive('/beranda')"
            class="w-4 h-0.5 rounded-full bg-[#0F5C54] mb-0.5"
          />
          <Home class="w-5 h-5" :stroke-width="isRouteActive('/beranda') ? 2 : 1.75" />
          <span class="text-[11px]">Beranda</span>
        </NuxtLink>

        <NuxtLink
          to="/aktivitas"
          class="relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 transition-colors"
          :class="
            isRouteActive('/aktivitas')
              ? 'text-[#0F5C54] bg-[#F0F7F6] font-semibold'
              : 'text-[#6B7280] font-medium'
          "
        >
          <div class="relative">
            <ClipboardCheck class="w-5 h-5" :stroke-width="isRouteActive('/aktivitas') ? 2 : 1.75" />
            <span
              v-if="activeDealsBadgeCount > 0"
              class="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0F5C54] text-white text-[10px] font-medium flex items-center justify-center"
            >
              {{ activeDealsBadgeCount }}
            </span>
          </div>
          <span class="text-[11px]">Aktivitas</span>
        </NuxtLink>

        <NuxtLink
          to="/obrolan"
          class="relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 transition-colors"
          :class="
            isRouteActive('/obrolan')
              ? 'text-[#0F5C54] bg-[#F0F7F6] font-semibold'
              : 'text-[#6B7280] font-medium'
          "
        >
          <div class="relative">
            <MessageCircle class="w-5 h-5" :stroke-width="isRouteActive('/obrolan') ? 2 : 1.75" />
            <span
              v-if="totalUnreadChats > 0"
              class="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0F5C54] text-white text-[10px] font-medium flex items-center justify-center"
            >
              {{ totalUnreadChats }}
            </span>
          </div>
          <span class="text-[11px]">Obrolan</span>
        </NuxtLink>

        <NuxtLink
          to="/profil"
          class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 transition-colors"
          :class="
            isRouteActive('/profil') || isRouteActive('/admin')
              ? 'text-[#0F5C54] bg-[#F0F7F6] font-semibold'
              : 'text-[#6B7280] font-medium'
          "
        >
          <User class="w-5 h-5" :stroke-width="isRouteActive('/profil') || isRouteActive('/admin') ? 2 : 1.75" />
          <span class="text-[11px]">Profil</span>
        </NuxtLink>
      </div>
    </nav>

    <!-- Modal Pilih Lokasi -->
    <Teleport to="body">
      <div
        v-if="isQuickSwitchOpen"
        class="fixed inset-0 z-50 bg-[#111827]/40 flex items-end md:items-center justify-center md:p-4"
        role="dialog"
        aria-modal="true"
        @click.self="isQuickSwitchOpen = false"
      >
        <div class="w-full md:max-w-lg bg-white rounded-t-xl md:rounded-xl md:my-auto border border-[#E5E7EB] px-5 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] md:pb-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-[#111827]">
                Pilih Area Lokasi
              </h2>
              <p class="text-xs font-normal text-[#6B7280] mt-0.5">
                Jarak lowongan dihitung dari titik kelurahan pilihan Anda.
              </p>
            </div>
            <button
              type="button"
              class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center hover:bg-[#F8F8F6]"
              aria-label="Tutup"
              @click="isQuickSwitchOpen = false"
            >
              <X class="w-5 h-5 text-[#6B7280]" />
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="preset in AREA_PRESETS"
              :key="preset.label"
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors"
              :class="
                currentUser.areaLabel === preset.label
                  ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
                  : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
              "
              @click="selectAreaQuickly(preset)"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <WorkerSplashModal />
    <CreateJobModal />
  </div>
</template>
