<script setup lang="ts">
import { computed, onMounted } from 'vue'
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

const isStandaloneRoute = computed(() =>
  ['/login', '/register', '/onboarding-profil'].includes(route.path),
)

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
</script>

<template>
  <div class="min-h-screen bg-[#F8F8F6] text-[#111827] flex flex-col font-sans">
    <!-- Top Navigation Bar Web -->
    <header
      v-if="!isStandaloneRoute"
      class="sticky top-0 z-30 bg-white border-b border-gray-200"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <!-- Kiri: Logo KerjaIn -->
        <div class="flex items-center gap-3 min-w-0">
          <NuxtLink
            to="/"
            class="flex items-center gap-2 shrink-0 min-h-[44px]"
            aria-label="Beranda KerjaIn"
          >
            <div class="w-8 h-8 rounded-lg bg-[#0F5C54] flex items-center justify-center shrink-0">
              <MapPin class="w-4 h-4 text-white" stroke-width="2" />
            </div>
            <span class="text-lg font-semibold tracking-tight text-[#0F5C54]">
              KerjaIn
            </span>
          </NuxtLink>

          <button
            type="button"
            class="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-lg text-xs font-normal text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6] transition-colors truncate"
            @click="isQuickSwitchOpen = true"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-[#0F5C54] shrink-0" />
            <span class="truncate">{{ currentUser.areaLabel }}</span>
          </button>
        </div>

        <!-- Tengah: Menu Teks Bersih Desktop (md ke atas) -->
        <nav
          aria-label="Navigasi Web"
          class="hidden md:flex items-center gap-1"
        >
          <NuxtLink
            to="/"
            class="min-h-[44px] px-3.5 py-2 rounded-lg text-sm transition-colors inline-flex items-center"
            :class="
              isRouteActive('/')
                ? 'text-[#0F5C54] font-semibold bg-[#F0F7F6]'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6] font-medium'
            "
          >
            Beranda
          </NuxtLink>

          <NuxtLink
            to="/aktivitas"
            class="min-h-[44px] px-3.5 py-2 rounded-lg text-sm transition-colors inline-flex items-center gap-1.5"
            :class="
              isRouteActive('/aktivitas')
                ? 'text-[#0F5C54] font-semibold bg-[#F0F7F6]'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6] font-medium'
            "
          >
            <span>Aktivitas</span>
            <span
              v-if="activeDealsBadgeCount > 0"
              class="text-xs font-medium text-[#0F5C54]"
            >
              ({{ activeDealsBadgeCount }})
            </span>
          </NuxtLink>

          <NuxtLink
            to="/obrolan"
            class="min-h-[44px] px-3.5 py-2 rounded-lg text-sm transition-colors inline-flex items-center gap-1.5"
            :class="
              isRouteActive('/obrolan')
                ? 'text-[#0F5C54] font-semibold bg-[#F0F7F6]'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6] font-medium'
            "
          >
            <span>Obrolan</span>
            <span
              v-if="totalUnreadChats > 0"
              class="text-xs font-medium text-[#0F5C54]"
            >
              ({{ totalUnreadChats }})
            </span>
          </NuxtLink>

          <NuxtLink
            to="/profil"
            class="min-h-[44px] px-3.5 py-2 rounded-lg text-sm transition-colors inline-flex items-center"
            :class="
              isRouteActive('/profil') || isRouteActive('/admin')
                ? 'text-[#0F5C54] font-semibold bg-[#F0F7F6]'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6] font-medium'
            "
          >
            Profil
          </NuxtLink>
        </nav>

        <!-- Kanan: Tombol Tawarkan Kerja -->
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            class="min-h-[44px] px-4 py-2 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors"
            @click="openCreateJobModal"
          >
            <Plus class="w-4 h-4 shrink-0" />
            <span>Tawarkan Kerja</span>
          </button>
        </div>
      </div>
    </header>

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
      class="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
    >
      <div class="grid grid-cols-4 gap-1 max-w-md mx-auto">
        <NuxtLink
          to="/"
          class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 transition-colors"
          :class="
            isRouteActive('/')
              ? 'text-[#0F5C54] bg-[#F0F7F6] font-semibold'
              : 'text-[#6B7280] font-medium'
          "
        >
          <Home class="w-5 h-5" :stroke-width="isRouteActive('/') ? 2 : 1.75" />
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
