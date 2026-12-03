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
} = useKerjaInState()

onMounted(() => {
  initPersistedState()
})

const isAuthPage = computed(() => route.path === '/login')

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
  <div class="min-h-screen bg-[#ECEAE4] text-[#1C1B18] flex justify-center font-sans">
    <!-- Kontainer Utama Mobile-First (360px - 414px, maksimal 440px di layar lebar) -->
    <div class="w-full max-w-[440px] min-h-screen bg-[#F6F5F1] flex flex-col border-x border-[#E5E2DC] relative">
      <!-- Top Header (disembunyikan pada halaman login) -->
      <header
        v-if="!isAuthPage"
        class="sticky top-0 z-30 bg-white border-b border-[#E5E2DC] px-4 py-3"
      >
        <div class="flex items-center justify-between gap-2.5">
          <!-- Logo KerjaIn + Indikator Lokasi -->
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2.5">
              <NuxtLink
                to="/"
                class="w-10 h-10 rounded-xl bg-[#0F5C54] flex items-center justify-center shrink-0"
                aria-label="Beranda KerjaIn"
              >
                <MapPin class="w-5 h-5 text-[#F6F5F1]" stroke-width="2.2" />
              </NuxtLink>

              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <NuxtLink
                    to="/"
                    class="text-lg font-semibold tracking-tight text-[#0F5C54] leading-none"
                  >
                    KerjaIn
                  </NuxtLink>
                  <span
                    class="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full border"
                    :class="
                      userMode === 'pekerja'
                        ? 'bg-[#EDF5F4] text-[#0F5C54] border-[#AED4CE]'
                        : 'bg-[#FDF3EE] text-[#C85A32] border-[#F0BEA7]'
                    "
                  >
                    {{ userMode === 'pekerja' ? 'Cari Kerja' : 'Pemberi Kerja' }}
                  </span>
                </div>

                <!-- Indikator Lokasi Kelurahan & GPS Aktif -->
                <button
                  type="button"
                  class="flex items-center gap-1.5 text-left text-xs text-[#5C5850] hover:text-[#0F5C54] min-h-[44px] py-1 -my-2 max-w-full"
                  aria-label="Ubah titik lokasi acuan"
                  @click="isQuickSwitchOpen = true"
                >
                  <span
                    class="w-2 h-2 rounded-full shrink-0"
                    :class="gpsActive ? 'bg-[#0F5C54]' : 'bg-[#C85A32]'"
                  />
                  <span class="font-medium text-[#0F5C54] shrink-0">
                    {{ gpsActive ? 'GPS Aktif' : 'Manual' }}
                  </span>
                  <span class="text-[#C5C0B6] shrink-0">•</span>
                  <span class="truncate font-normal text-[#1C1B18]">
                    {{ currentUser.areaLabel }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- Tombol CTA Tawarkan Kerja -->
          <button
            type="button"
            class="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs flex items-center gap-1.5 shrink-0 transition-colors"
            @click="openCreateJobModal"
          >
            <Plus class="w-4 h-4 shrink-0" stroke-width="2.2" />
            <span>Tawarkan Kerja</span>
          </button>
        </div>
      </header>

      <!-- Banner Umpan Balik Global -->
      <div
        v-if="feedbackBanner && !isAuthPage"
        class="px-4 pt-3"
      >
        <div
          role="status"
          class="rounded-2xl px-4 py-3 border flex items-start justify-between gap-2.5"
          :class="
            feedbackBanner.tone === 'warning'
              ? 'bg-[#FDF3EE] border-[#F0BEA7] text-[#1C1B18]'
              : feedbackBanner.tone === 'success'
                ? 'bg-[#EDF5F4] border-[#AED4CE] text-[#1C1B18]'
                : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
          "
        >
          <div class="flex items-start gap-2 min-w-0">
            <CheckCircle2
              class="w-4 h-4 shrink-0 mt-0.5"
              :class="feedbackBanner.tone === 'warning' ? 'text-[#C85A32]' : 'text-[#0F5C54]'"
            />
            <p class="text-xs font-medium leading-relaxed">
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

      <!-- Konten Halaman -->
      <main class="flex-1" :class="!isAuthPage ? 'pb-24' : ''">
        <slot />
      </main>

      <!-- Bottom Navigation Bar -->
      <nav
        v-if="!isAuthPage"
        aria-label="Navigasi Utama"
        class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 bg-white border-t border-[#E5E2DC] px-2 pt-1.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      >
        <div class="grid grid-cols-4 gap-1">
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

      <!-- Modal Switch Lokasi & Akun Cepat -->
      <Teleport to="body">
        <div
          v-if="isQuickSwitchOpen"
          class="fixed inset-0 z-50 bg-[#1C1B18]/50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          @click.self="isQuickSwitchOpen = false"
        >
          <div class="w-full max-w-[440px] bg-white rounded-t-2xl sm:rounded-2xl border border-[#E5E2DC] px-5 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-4">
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
              to="/login"
              class="w-full min-h-[44px] rounded-xl border border-[#0F5C54] text-[#0F5C54] font-medium text-xs flex items-center justify-center hover:bg-[#EDF5F4]"
              @click="isQuickSwitchOpen = false"
            >
              Atur Alamat Lengkap / Simulasi Masuk Akun Google
            </NuxtLink>
          </div>
        </div>
      </Teleport>

      <!-- Modal Global: Pengaturan Cepat Pekerja & Tawarkan Kerja -->
      <WorkerSplashModal />
      <CreateJobModal />
    </div>
  </div>
</template>
