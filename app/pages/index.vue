<script setup lang="ts">
import { computed } from 'vue'
import {
  BadgeCheck,
  Briefcase,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Navigation,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-vue-next'
import {
  RADIUS_OPTIONS,
  SKILL_CATEGORIES,
  formatDistanceKm,
  formatRupiah,
  type JobPosting,
  type SkillCategory,
} from '~/composables/useKerjaInState'

definePageMeta({
  middleware: 'auth',
})

const router = useRouter()

const {
  currentUser,
  filteredJobs,
  workerPrefs,
  userMode,
  searchQuery,
  selectedCategoryFilter,
  includeOutsideRadius,
  activeSkillsSummary,
  openSplash,
  openCreateJobModal,
  toggleReadyToWork,
  toggleUserMode,
  getUserDealForJob,
  applyToJob,
  openOrCreateChatForJob,
} = useKerjaInState()

const categoryFilterOptions: Array<SkillCategory | 'Semua'> = [
  'Semua',
  ...SKILL_CATEGORIES,
]

const activeDaysSummary = computed(() => {
  if (workerPrefs.value.everyDay || workerPrefs.value.availableDays.length === 7) {
    return 'Setiap Hari'
  }
  return `${workerPrefs.value.availableDays.length} hari/minggu`
})

function resetFilters() {
  searchQuery.value = ''
  selectedCategoryFilter.value = 'Semua'
  includeOutsideRadius.value = false
}

function handleChatClick(job: JobPosting) {
  openOrCreateChatForJob(job)
  router.push('/obrolan')
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
    <!-- Info Mode Pemberi Kerja -->
    <section
      v-if="userMode === 'pemberi_kerja'"
      class="rounded-2xl bg-[#FDF3EE] border border-[#F0BEA7] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div>
        <h2 class="text-sm font-semibold text-[#1C1B18]">
          Mode Pemberi Kerja Aktif
        </h2>
        <p class="text-xs font-normal text-[#5C5850] mt-1 leading-relaxed">
          Anda dapat membuat lowongan baru atau membuka lowongan milik Anda untuk memilih pelamar.
        </p>
      </div>
      <div class="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          class="min-h-[44px] px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#A84824] text-white text-xs font-medium"
          @click="openCreateJobModal"
        >
          Buat Lowongan Baru
        </button>
        <button
          type="button"
          class="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E2DC] text-[#1C1B18] text-xs font-medium"
          @click="toggleUserMode"
        >
          Kembali Mode Pekerja
        </button>
      </div>
    </section>

    <!-- Tata Letak Web 2-Kolom di Desktop (lg:grid-cols-12) -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- SIDEBAR KIRI (lg:col-span-4): Status Kesiapan Kerja + Panel Filter & Radius -->
      <aside class="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
        <!-- Kartu Status Kesiapan Kerja -->
        <section
          aria-labelledby="status-kesiapan-title"
          class="rounded-2xl border p-4 sm:p-5 transition-colors"
          :class="
            workerPrefs.isAvailableToday
              ? 'bg-white border-[#0F5C54]'
              : 'bg-white border-[#E5E2DC]'
          "
        >
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <span
                id="status-kesiapan-title"
                class="text-[11px] font-medium uppercase tracking-wide"
                :class="workerPrefs.isAvailableToday ? 'text-[#0F5C54]' : 'text-[#5C5850]'"
              >
                Status Kesiapan Anda
              </span>
              <h1 class="text-base font-semibold text-[#1C1B18] leading-snug mt-0.5">
                Siap Kerja Hari Ini
              </h1>
              <p
                class="text-xs font-normal mt-0.5"
                :class="workerPrefs.isAvailableToday ? 'text-[#0F5C54]' : 'text-[#5C5850]'"
              >
                {{
                  workerPrefs.isAvailableToday
                    ? 'Aktif • Siap terima panggilan kerja terdekat'
                    : 'Nonaktif • Notifikasi tawaran sementara dijeda'
                }}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              :aria-checked="workerPrefs.isAvailableToday"
              aria-label="Sakelar Siap Kerja Hari Ini"
              class="min-h-[46px] min-w-[100px] px-3 rounded-xl font-medium text-xs flex items-center justify-between gap-2 shrink-0 transition-colors border"
              :class="
                workerPrefs.isAvailableToday
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'bg-[#F6F5F1] border-[#E5E2DC] text-[#1C1B18]'
              "
              @click="toggleReadyToWork"
            >
              <span>{{ workerPrefs.isAvailableToday ? 'Aktif' : 'Nonaktif' }}</span>
              <span
                class="w-4 h-4 rounded-full shrink-0"
                :class="
                  workerPrefs.isAvailableToday
                    ? 'bg-[#AED4CE] ring-2 ring-white'
                    : 'bg-[#C5C0B6]'
                "
              />
            </button>
          </div>

          <div class="mt-3.5 pt-3 border-t border-dashed border-[#E5E2DC] flex items-center justify-between gap-2">
            <button
              type="button"
              class="min-w-0 flex-1 text-left rounded-xl p-1.5 -ml-1.5 hover:bg-[#F6F5F1] transition-colors"
              aria-label="Buka pengaturan keahlian dan radius"
              @click="openSplash"
            >
              <div class="text-xs font-medium text-[#1C1B18] truncate">
                Keahlian: <span class="text-[#0F5C54]">{{ activeSkillsSummary }}</span>
              </div>
              <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs font-normal text-[#5C5850]">
                <span class="inline-flex items-center gap-1">
                  <Compass class="w-3.5 h-3.5 text-[#0F5C54]" />
                  Radius {{ workerPrefs.workRadiusKm }} km
                </span>
                <span class="text-[#D6D1C7]">•</span>
                <span class="inline-flex items-center gap-1">
                  <Clock class="w-3.5 h-3.5 text-[#0F5C54]" />
                  {{ activeDaysSummary }}
                </span>
              </div>
            </button>

            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-xl border border-[#0F5C54] bg-[#EDF5F4] text-[#0F5C54] hover:bg-[#D4E9E6] font-medium text-xs flex items-center gap-1.5 shrink-0 transition-colors"
              @click="openSplash"
            >
              <SlidersHorizontal class="w-4 h-4 shrink-0" />
              <span>Ubah</span>
            </button>
          </div>
        </section>

        <!-- Panel Filter Kategori & Radius -->
        <section
          aria-label="Panel Filter Kategori dan Radius"
          class="rounded-2xl bg-white border border-[#E5E2DC] p-4 sm:p-5 space-y-4"
        >
          <div class="space-y-2.5">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-semibold text-[#1C1B18]">
                Filter Kategori
              </h2>
              <button
                v-if="selectedCategoryFilter !== 'Semua'"
                type="button"
                class="min-h-[44px] px-2 text-xs font-medium text-[#0F5C54] underline"
                @click="selectedCategoryFilter = 'Semua'"
              >
                Tampilkan Semua
              </button>
            </div>

            <!-- Mobile: Horizontal Scroll; Desktop (lg:): Grid / List rapi -->
            <div
              class="flex lg:flex-wrap items-center gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-0.5"
              role="tablist"
              aria-label="Filter kategori pekerjaan"
            >
              <button
                v-for="cat in categoryFilterOptions"
                :key="cat"
                type="button"
                role="tab"
                :aria-selected="selectedCategoryFilter === cat"
                class="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors shrink-0"
                :class="
                  selectedCategoryFilter === cat
                    ? 'bg-[#0F5C54] text-white border-[#0F5C54]'
                    : 'bg-[#F6F5F1] text-[#1C1B18] border-[#E5E2DC] hover:bg-[#EDF5F4]'
                "
                @click="selectedCategoryFilter = cat"
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <!-- Pengatur Radius Cepat -->
          <div class="space-y-2 pt-3 border-t border-dashed border-[#E5E2DC]">
            <div class="flex items-center justify-between text-xs font-medium text-[#1C1B18]">
              <span>Batas Jarak Lokasi</span>
              <span class="text-[#0F5C54]">{{ workerPrefs.workRadiusKm }} km</span>
            </div>
            <div class="grid grid-cols-4 gap-2">
              <button
                v-for="km in RADIUS_OPTIONS"
                :key="km"
                type="button"
                class="min-h-[44px] rounded-xl border text-xs font-medium transition-colors"
                :class="
                  workerPrefs.workRadiusKm === km && !includeOutsideRadius
                    ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                    : 'bg-white border-[#E5E2DC] text-[#1C1B18] hover:bg-[#F6F5F1]'
                "
                @click="workerPrefs.workRadiusKm = km; includeOutsideRadius = false"
              >
                {{ km }} km
              </button>
            </div>
          </div>

          <!-- Toggle Semua Area (Luar Radius) -->
          <div class="pt-3 border-t border-dashed border-[#E5E2DC] flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-[#1C1B18]">
                Semua Area (Luar Radius)
              </div>
              <div class="text-[11px] font-normal text-[#5C5850]">
                {{
                  includeOutsideRadius
                    ? 'Menampilkan lowongan hingga kecamatan lain'
                    : `Fokus dalam jarak ${workerPrefs.workRadiusKm} km`
                }}
              </div>
            </div>

            <button
              type="button"
              role="switch"
              :aria-checked="includeOutsideRadius"
              aria-label="Semua Area (Luar Radius)"
              class="min-h-[44px] min-w-[78px] px-3 rounded-xl border font-medium text-xs flex items-center justify-center shrink-0 transition-colors"
              :class="
                includeOutsideRadius
                  ? 'bg-[#C85A32] border-[#C85A32] text-white'
                  : 'bg-[#F6F5F1] border-[#E5E2DC] text-[#1C1B18]'
              "
              @click="includeOutsideRadius = !includeOutsideRadius"
            >
              {{ includeOutsideRadius ? 'Aktif' : 'Mati' }}
            </button>
          </div>
        </section>
      </aside>

      <!-- AREA UTAMA KANAN (lg:col-span-8): Bilah Pencarian & Grid Kartu Lowongan -->
      <div class="lg:col-span-8 space-y-5">
        <!-- Bilah Pencarian -->
        <section aria-label="Pencarian Lowongan" class="space-y-3">
          <div class="relative">
            <Search
              class="w-5 h-5 text-[#5C5850] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Cari pekerjaan: angkut, atap, cat, listrik, kebun..."
              aria-label="Cari pekerjaan"
              class="w-full min-h-[48px] pl-11 pr-12 py-2.5 rounded-2xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18] placeholder:text-[#5C5850]"
            >
            <button
              v-if="searchQuery"
              type="button"
              class="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#5C5850] hover:bg-[#F6F5F1] absolute right-1 top-1/2 -translate-y-1/2"
              aria-label="Hapus kata kunci"
              @click="searchQuery = ''"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="flex items-center justify-between px-0.5">
            <h2 class="text-sm sm:text-base font-semibold text-[#1C1B18]">
              Lowongan Terdekat ({{ filteredJobs.length }})
            </h2>
            <button
              v-if="searchQuery || selectedCategoryFilter !== 'Semua' || includeOutsideRadius"
              type="button"
              class="min-h-[44px] px-2.5 text-xs font-medium text-[#0F5C54] underline underline-offset-2"
              @click="resetFilters"
            >
              Reset Filter
            </button>
          </div>
        </section>

        <!-- Daftar Kartu Lowongan (Grid 1 Kolom Mobile, 2 Kolom Desktop md:grid-cols-2) -->
        <section
          v-if="filteredJobs.length > 0"
          class="grid grid-cols-1 md:grid-cols-2 gap-4"
          aria-label="Daftar Lowongan Pekerjaan"
        >
          <article
            v-for="job in filteredJobs"
            :key="job.id"
            class="rounded-2xl bg-white border border-[#E5E2DC] p-4 sm:p-5 flex flex-col justify-between gap-3.5"
          >
            <div class="space-y-3.5">
              <!-- Baris 1: Badge Kategori & Status + Baris Jarak Riil Terpisah -->
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] text-[11px] font-medium">
                    {{ job.category }}
                  </span>
                  <span
                    v-if="job.employerId === currentUser.id"
                    class="inline-flex items-center px-2 py-1 rounded-lg bg-[#FDF3EE] border border-[#F0BEA7] text-[#C85A32] text-[11px] font-medium"
                  >
                    Lowongan Anda
                  </span>
                  <span
                    v-else-if="job.urgent"
                    class="inline-flex items-center px-2 py-1 rounded-lg bg-[#FDF3EE] border border-[#F0BEA7] text-[#C85A32] text-[11px] font-medium"
                  >
                    Butuh Cepat
                  </span>
                  <span
                    v-if="job.distanceKm > workerPrefs.workRadiusKm"
                    class="inline-flex items-center px-2 py-1 rounded-lg bg-[#F6F5F1] border border-[#E5E2DC] text-[#5C5850] text-[11px] font-medium"
                  >
                    Luar Radius
                  </span>
                </div>

                <div class="flex items-center gap-1.5 text-xs font-medium text-[#1C1B18]">
                  <Navigation class="w-3.5 h-3.5 text-[#0F5C54] shrink-0" />
                  <span>{{ formatDistanceKm(job.distanceKm) }}</span>
                </div>
              </div>

              <!-- Baris 2: Judul (line-clamp-2) & Deskripsi -->
              <NuxtLink :to="`/jobs/${job.id}`" class="block group">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-base font-semibold text-[#1C1B18] group-hover:text-[#0F5C54] leading-snug line-clamp-2">
                    {{ job.title }}
                  </h3>
                  <ChevronRight class="w-4 h-4 text-[#5C5850] shrink-0 mt-1" />
                </div>
                <p class="text-xs font-normal text-[#5C5850] mt-1 leading-relaxed line-clamp-2">
                  {{ job.description }}
                </p>
              </NuxtLink>

              <!-- Baris 3: Upah Bersih & Durasi -->
              <div class="rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div class="text-[11px] font-normal text-[#5C5850]">
                    Upah Bersih Diterima
                  </div>
                  <div class="text-base font-semibold text-[#C85A32] leading-tight mt-0.5">
                    {{ formatRupiah(job.wagePerPerson) }}
                    <span class="text-xs font-medium text-[#1C1B18]">
                      • {{ job.durationHours }} Jam ({{ job.workersNeeded }} org)
                    </span>
                  </div>
                </div>
                <span class="text-[11px] font-medium text-[#5C5850] shrink-0">
                  {{ job.refCode }}
                </span>
              </div>

              <!-- Baris 4: Poin Perjanjian Kerja -->
              <div v-if="job.agreementTerms.length > 0" class="flex flex-wrap gap-1.5">
                <span
                  v-for="term in job.agreementTerms"
                  :key="term"
                  class="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#F6F5F1] border border-[#E5E2DC] text-[11px] font-normal text-[#1C1B18]"
                >
                  ✓ {{ term }}
                </span>
              </div>
            </div>

            <div class="space-y-3">
              <!-- Baris 5: Area Umum & Waktu Kerja -->
              <div class="grid grid-cols-2 gap-2 text-xs font-normal text-[#1C1B18]">
                <div class="flex items-center gap-1.5 min-w-0">
                  <MapPin class="w-4 h-4 text-[#0F5C54] shrink-0" />
                  <span class="truncate">{{ job.publicAreaLabel }}</span>
                </div>
                <div class="flex items-center gap-1.5 min-w-0 justify-end">
                  <Clock class="w-4 h-4 text-[#0F5C54] shrink-0" />
                  <span class="truncate">{{ job.workDateLabel }}, {{ job.workTimeLabel }}</span>
                </div>
              </div>

              <!-- Baris 6: Pemberi Kerja + Lencana KTP Terverifikasi -->
              <div class="pt-3 border-t border-dashed border-[#E5E2DC] flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <div class="w-7 h-7 rounded-full bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] font-semibold text-xs flex items-center justify-center shrink-0">
                    {{ job.employerName.charAt(0) }}
                  </div>
                  <span class="text-xs font-medium text-[#1C1B18] truncate">
                    {{ job.employerName }}
                  </span>
                </div>

                <span
                  v-if="job.employerKtpVerified"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] text-[11px] font-medium shrink-0"
                >
                  <ShieldCheck class="w-3.5 h-3.5 text-[#0F5C54]" />
                  KTP Terverifikasi
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F6F5F1] border border-[#E5E2DC] text-[#5C5850] text-[11px] font-normal shrink-0"
                >
                  Menunggu KTP
                </span>
              </div>

              <!-- Baris 7: Dua Tombol Aksi -->
              <div v-if="job.employerId === currentUser.id" class="pt-0.5">
                <NuxtLink
                  :to="`/jobs/${job.id}`"
                  class="w-full min-h-[46px] px-3 py-2.5 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Briefcase class="w-4 h-4 shrink-0" />
                  <span>Lihat Detail & Pilih Pelamar</span>
                </NuxtLink>
              </div>

              <div v-else class="grid grid-cols-2 gap-2.5 pt-0.5">
                <button
                  type="button"
                  class="min-h-[46px] px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#F6F5F1] text-[#1C1B18] font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
                  @click="handleChatClick(job)"
                >
                  <MessageCircle class="w-4 h-4 text-[#0F5C54] shrink-0" />
                  <span>Tanya (Chat)</span>
                </button>

                <button
                  type="button"
                  class="min-h-[46px] px-3 py-2.5 rounded-xl font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
                  :class="
                    getUserDealForJob(job.id)
                      ? 'bg-[#EDF5F4] border border-[#0F5C54] text-[#0F5C54]'
                      : 'bg-[#0F5C54] hover:bg-[#0B4741] text-white'
                  "
                  @click="applyToJob(job)"
                >
                  <BadgeCheck v-if="getUserDealForJob(job.id)" class="w-4 h-4 shrink-0" />
                  <Briefcase v-else class="w-4 h-4 shrink-0" />
                  <span>
                    {{
                      getUserDealForJob(job.id)?.status === 'accepted' ||
                      getUserDealForJob(job.id)?.status === 'in_progress'
                        ? 'Deal Terkunci'
                        : getUserDealForJob(job.id)
                          ? 'Sudah Melamar'
                          : 'Ambil Pekerjaan'
                    }}
                  </span>
                </button>
              </div>
            </div>
          </article>
        </section>

        <!-- Tampilan Kosong -->
        <section
          v-else
          class="rounded-2xl bg-white border border-[#E5E2DC] p-6 text-center space-y-3"
        >
          <div class="w-12 h-12 rounded-2xl bg-[#EDF5F4] text-[#0F5C54] flex items-center justify-center mx-auto">
            <Search class="w-6 h-6" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-[#1C1B18]">
              Belum ada lowongan cocok di radius {{ workerPrefs.workRadiusKm }} km
            </h3>
            <p class="text-xs font-normal text-[#5C5850] mt-1">
              Aktifkan "Semua Area (Luar Radius)" untuk mencari pekerjaan di kecamatan sebelah.
            </p>
          </div>
          <div class="grid grid-cols-2 max-w-sm mx-auto gap-2.5 pt-1">
            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-xl bg-[#0F5C54] text-white text-xs font-medium"
              @click="includeOutsideRadius = true"
            >
              Buka Semua Area
            </button>
            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-[#1C1B18] text-xs font-medium"
              @click="resetFilters"
            >
              Reset Pencarian
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
