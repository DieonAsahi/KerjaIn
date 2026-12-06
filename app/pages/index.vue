<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-vue-next'
import {
  RADIUS_OPTIONS,
  SKILL_CATEGORIES,
  formatDistanceKm,
  formatWageWithUnit,
  type JobPosting,
  type SkillCategory,
} from '~/composables/useKerjaInState'

const router = useRouter()

definePageMeta({
  middleware: 'auth',
})

const {
  currentUser,
  filteredJobs,
  workerPrefs,
  searchQuery,
  selectedCategoryFilter,
  includeOutsideRadius,
  activeSkillsSummary,
  openSplash,
  toggleReadyToWork,
  getUserDealForJob,
  getRemainingQuota,
  applyToJob,
  openOrCreateChatForJob,
} = useKerjaInState()

type QuickFilterMode = 'semua' | 'butuh_hari_ini' | 'upah_tertinggi' | 'terdekat'

const QUICK_FILTER_OPTIONS: Array<{ value: QuickFilterMode, label: string }> = [
  { value: 'semua', label: 'Semua' },
  { value: 'butuh_hari_ini', label: 'Butuh Hari Ini' },
  { value: 'upah_tertinggi', label: 'Upah Tertinggi' },
  { value: 'terdekat', label: 'Terdekat' },
]

const quickFilter = ref<QuickFilterMode>('semua')
const showAllCategories = ref(false)
const reportingJob = ref<JobPosting | null>(null)

const visibleCategoryOptions = computed<Array<SkillCategory | 'Semua'>>(() => {
  const base = showAllCategories.value ? SKILL_CATEGORIES : SKILL_CATEGORIES.slice(0, 6)
  if (
    selectedCategoryFilter.value !== 'Semua' &&
    !base.includes(selectedCategoryFilter.value)
  ) {
    return ['Semua', ...base, selectedCategoryFilter.value]
  }
  return ['Semua', ...base]
})

const activeDaysSummary = computed(() => {
  if (workerPrefs.value.everyDay || workerPrefs.value.availableDays.length === 7) {
    return 'Setiap Hari'
  }
  return `${workerPrefs.value.availableDays.length} hari/minggu`
})

const activeRadiusLabel = computed(() =>
  includeOutsideRadius.value ? 'Semua Area' : `${workerPrefs.value.workRadiusKm} km`,
)

function isJobToday(job: JobPosting) {
  return Boolean(job.urgent) || job.workDateLabel.toLowerCase().includes('hari ini')
}

const displayedJobs = computed(() => {
  const list = [...filteredJobs.value]
  if (quickFilter.value === 'butuh_hari_ini') {
    return list.filter(job => isJobToday(job))
  }
  if (quickFilter.value === 'upah_tertinggi') {
    return list.sort((a, b) => b.wagePerPerson - a.wagePerPerson)
  }
  if (quickFilter.value === 'terdekat') {
    return list.sort((a, b) => a.distanceKm - b.distanceKm)
  }
  return list
})

const sortSummaryLabel = computed(() => {
  if (quickFilter.value === 'upah_tertinggi') {
    return 'Diurutkan dari upah tertinggi'
  }
  if (quickFilter.value === 'butuh_hari_ini') {
    return 'Menampilkan lowongan butuh hari ini'
  }
  return 'Diurutkan dari jarak terdekat'
})

function selectRadius(km: typeof RADIUS_OPTIONS[number]) {
  workerPrefs.value.workRadiusKm = km
  includeOutsideRadius.value = false
}

function selectAllAreas() {
  includeOutsideRadius.value = true
}

function resetFilters() {
  searchQuery.value = ''
  selectedCategoryFilter.value = 'Semua'
  includeOutsideRadius.value = false
  quickFilter.value = 'semua'
}

function handleChatClick(job: JobPosting) {
  openOrCreateChatForJob(job)
  router.push('/obrolan')
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- SIDEBAR KIRI (lg:col-span-4 xl:col-span-3): Status Kesiapan & Filter Ringkas -->
      <aside class="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 space-y-4">
        <!-- Kartu Status Kesiapan Kerja -->
        <section
          aria-labelledby="status-kesiapan-title"
          class="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-3"
        >
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <h1
                id="status-kesiapan-title"
                class="text-sm font-semibold text-[#111827]"
              >
                Siap Kerja Hari Ini
              </h1>
              <p class="text-xs font-normal text-[#6B7280] mt-0.5">
                {{ workerPrefs.isAvailableToday ? 'Status aktif menerima tawaran' : 'Notifikasi dijeda sementara' }}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              :aria-checked="workerPrefs.isAvailableToday"
              aria-label="Sakelar Siap Kerja Hari Ini"
              class="min-h-[44px] min-w-[78px] px-3 rounded-lg text-xs font-medium border transition-colors shrink-0"
              :class="
                workerPrefs.isAvailableToday
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'bg-[#F8F8F6] border-[#E5E7EB] text-[#6B7280]'
              "
              @click="toggleReadyToWork"
            >
              {{ workerPrefs.isAvailableToday ? 'Aktif' : 'Mati' }}
            </button>
          </div>

          <div class="pt-3 border-t border-gray-200 space-y-1.5 text-xs text-[#6B7280]">
            <div class="truncate">
              Keahlian: <span class="font-medium text-[#111827]">{{ activeSkillsSummary }}</span>
            </div>
            <div>
              Radius: <span class="font-medium text-[#111827]">{{ activeRadiusLabel }}</span> • {{ activeDaysSummary }}
            </div>
          </div>

          <button
            type="button"
            class="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-xs font-medium text-[#111827] flex items-center justify-center gap-1.5 transition-colors"
            @click="openSplash"
          >
            <SlidersHorizontal class="w-4 h-4 text-[#6B7280]" />
            <span>Ubah Preferensi</span>
          </button>
        </section>

        <!-- Panel Filter Kategori & Radius Ringkas -->
        <section
          aria-label="Filter Kategori dan Radius"
          class="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-4"
        >
          <div class="space-y-2">
            <h2 class="text-xs font-semibold text-[#111827]">
              Kategori Pekerjaan
            </h2>
            <div class="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible no-scrollbar">
              <button
                v-for="cat in visibleCategoryOptions"
                :key="cat"
                type="button"
                class="min-h-[44px] px-3 py-2 rounded-lg text-xs text-left whitespace-nowrap transition-colors shrink-0 border lg:border-0"
                :class="
                  selectedCategoryFilter === cat
                    ? 'bg-[#F0F7F6] text-[#0F5C54] font-semibold border-[#0F5C54]'
                    : 'bg-white text-[#6B7280] hover:bg-[#F8F8F6] hover:text-[#111827] border-[#E5E7EB] font-medium'
                "
                @click="selectedCategoryFilter = cat"
              >
                {{ cat }}
              </button>
            </div>
            <button
              type="button"
              class="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#F8F8F6] hover:bg-gray-100 text-xs font-medium text-[#0F5C54] text-left transition-colors"
              @click="showAllCategories = !showAllCategories"
            >
              {{ showAllCategories ? 'Tampilkan 6 kategori utama' : `Lihat semua kategori (${SKILL_CATEGORIES.length})` }}
            </button>
          </div>

          <div class="pt-3 border-t border-gray-200 space-y-2.5">
            <div class="flex items-center justify-between text-xs gap-2">
              <span class="font-medium text-[#111827]">Jangkauan Lokasi</span>
              <span class="font-medium text-[#0F5C54]">{{ activeRadiusLabel }}</span>
            </div>
            <div
              role="radiogroup"
              aria-label="Jangkauan Radius Lokasi"
              class="grid grid-cols-2 gap-1.5"
            >
              <button
                v-for="km in RADIUS_OPTIONS"
                :key="km"
                type="button"
                role="radio"
                :aria-checked="!includeOutsideRadius && workerPrefs.workRadiusKm === km"
                class="min-h-[44px] px-2.5 rounded-lg border text-xs font-medium transition-colors"
                :class="
                  !includeOutsideRadius && workerPrefs.workRadiusKm === km
                    ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                    : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
                "
                @click="selectRadius(km)"
              >
                {{ km }} km
              </button>
              <button
                type="button"
                role="radio"
                :aria-checked="includeOutsideRadius"
                class="col-span-2 min-h-[44px] px-3 rounded-lg border text-xs font-medium transition-colors"
                :class="
                  includeOutsideRadius
                    ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                    : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
                "
                @click="selectAllAreas"
              >
                Semua Area
              </button>
            </div>
          </div>
        </section>
      </aside>

      <!-- AREA KANAN (lg:col-span-8 xl:col-span-9): Search Bar, Filter Cepat & Daftar Lowongan -->
      <div class="lg:col-span-8 xl:col-span-9 space-y-4">
        <!-- Search Bar & Filter Cepat -->
        <div class="flex flex-col xl:flex-row xl:items-center gap-3">
          <div class="flex flex-1 items-center gap-2 min-w-0">
            <div class="relative flex-1 min-w-0">
              <Search class="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="searchQuery"
                type="search"
                placeholder="Cari pekerjaan harian: angkut, cat, kurir, serabutan..."
                aria-label="Cari pekerjaan"
                class="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
              >
              <button
                v-if="searchQuery"
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F8F8F6] absolute right-0 top-1/2 -translate-y-1/2"
                aria-label="Hapus pencarian"
                @click="searchQuery = ''"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <button
              v-if="searchQuery || selectedCategoryFilter !== 'Semua' || includeOutsideRadius || quickFilter !== 'semua'"
              type="button"
              class="min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-xs font-medium text-[#111827] shrink-0"
              @click="resetFilters"
            >
              Reset
            </button>
          </div>

          <div
            class="flex flex-wrap items-center gap-1.5 shrink-0"
            role="group"
            aria-label="Filter cepat lowongan"
          >
            <button
              v-for="opt in QUICK_FILTER_OPTIONS"
              :key="opt.value"
              type="button"
              class="min-h-[44px] px-3.5 py-2 rounded-lg border text-xs whitespace-nowrap transition-colors"
              :class="
                quickFilter === opt.value
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white font-semibold'
                  : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6] font-medium'
              "
              @click="quickFilter = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-[#111827]">
            {{ displayedJobs.length }} Lowongan Tersedia
          </h2>
          <span class="text-xs font-normal text-[#6B7280]">
            {{ sortSummaryLabel }}
          </span>
        </div>

        <!-- Grid Kartu Lowongan (1 kolom mobile, 2 kolom desktop) -->
        <section
          v-if="displayedJobs.length > 0"
          class="grid grid-cols-1 md:grid-cols-2 gap-4"
          aria-label="Daftar Lowongan"
        >
          <article
            v-for="job in displayedJobs"
            :key="job.id"
            class="rounded-xl bg-white border border-[#E5E7EB] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:border-[#0F5C54]/35 hover:shadow-[0_2px_12px_rgba(15,92,84,0.06)]"
          >
            <div class="space-y-3">
              <!-- Baris Kategori, Urgensi & Jarak -->
              <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span class="px-2.5 py-1 rounded-md bg-[#F8F8F6] border border-[#E5E7EB] text-[11px] font-medium text-[#6B7280]">
                    {{ job.category }}
                  </span>
                  <span
                    v-if="isJobToday(job)"
                    class="px-2.5 py-1 rounded-md bg-[#F0F7F6] border border-[#0F5C54]/30 text-[11px] font-semibold text-[#0F5C54]"
                  >
                    Butuh Hari Ini
                  </span>
                </div>
                <span class="text-xs font-normal text-[#6B7280] shrink-0">
                  {{ formatDistanceKm(job.distanceKm) }}
                </span>
              </div>

              <!-- Judul & Deskripsi -->
              <NuxtLink :to="`/jobs/${job.id}`" class="block group">
                <h3 class="text-[15px] font-semibold text-[#111827] group-hover:text-[#0F5C54] leading-snug line-clamp-2 break-words">
                  {{ job.title }}
                </h3>
                <p class="text-xs font-normal text-[#6B7280] mt-1 leading-relaxed line-clamp-2">
                  {{ job.description }}
                </p>
              </NuxtLink>

              <!-- Nominal Upah, Durasi & Kuota Pekerja -->
              <div class="pt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <div>
                  <span class="text-base font-semibold text-[#0F5C54] tabular-nums">
                    {{ formatWageWithUnit(job.wagePerPerson, job.wageUnit) }}
                  </span>
                  <span class="text-xs font-normal text-[#6B7280] tabular-nums">
                    • Estimasi {{ job.durationHours }} Jam
                  </span>
                  <div
                    v-if="job.isNegotiable"
                    class="text-[11px] font-normal text-[#6B7280] mt-0.5"
                  >
                    Bisa diskusi di chat
                  </div>
                </div>
                <span class="inline-flex items-center gap-1 text-xs font-medium text-[#111827] shrink-0 tabular-nums">
                  <Users class="w-3.5 h-3.5 text-[#0F5C54]" />
                  <span>
                    {{
                      getRemainingQuota(job) > 0
                        ? `Sisa ${getRemainingQuota(job)} dari ${job.workersNeeded} orang`
                        : 'Kuota terpenuhi'
                    }}
                  </span>
                </span>
              </div>

              <!-- Lokasi & Jadwal -->
              <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-normal text-[#6B7280]">
                <span class="inline-flex items-center gap-1">
                  <MapPin class="w-3.5 h-3.5 shrink-0" />
                  <span>{{ job.publicAreaLabel }}</span>
                </span>
                <span class="inline-flex items-center gap-1">
                  <Clock class="w-3.5 h-3.5 shrink-0" />
                  <span>{{ job.workDateLabel }}, {{ job.workTimeLabel }}</span>
                </span>
              </div>

              <!-- Ringkasan Hak & Perjanjian Kerja -->
              <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] px-3 py-2 flex items-start gap-2">
                <CheckCircle2 class="w-3.5 h-3.5 text-[#0F5C54] shrink-0 mt-0.5" />
                <p class="text-[11px] font-medium text-[#111827] leading-relaxed">
                  {{ job.agreementTerms.slice(0, 3).join(' • ') }}
                </p>
              </div>
            </div>

            <!-- Footer Pemberi Kerja & Aksi -->
            <div class="pt-3 border-t border-gray-200 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                  <span class="text-xs font-medium text-[#111827] truncate">
                    {{ job.employerName }}
                  </span>
                  <span
                    v-if="job.employerKtpVerified"
                    class="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5C54] shrink-0"
                  >
                    <ShieldCheck class="w-3.5 h-3.5" />
                    <span>KTP Terverifikasi</span>
                  </span>
                </div>

                <button
                  v-if="job.employerId !== currentUser.id"
                  type="button"
                  class="min-h-[44px] px-2.5 rounded-lg text-xs font-medium text-[#6B7280] hover:text-red-700 hover:bg-red-50 inline-flex items-center gap-1 shrink-0 transition-colors"
                  @click="reportingJob = job"
                >
                  <Flag class="w-3.5 h-3.5 shrink-0" />
                  <span>Laporkan</span>
                </button>
              </div>

              <div v-if="job.employerId === currentUser.id">
                <NuxtLink
                  :to="`/jobs/${job.id}`"
                  class="w-full min-h-[44px] px-3 py-2 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-xs sm:text-sm font-medium flex items-center justify-center transition-colors"
                >
                  Lihat Detail & Pelamar
                </NuxtLink>
              </div>

              <div v-else class="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  class="min-h-[44px] px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                  @click="handleChatClick(job)"
                >
                  <MessageCircle class="w-4 h-4 text-[#6B7280] shrink-0" />
                  <span>Tanya</span>
                </button>

                <button
                  type="button"
                  class="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center justify-center transition-colors"
                  :class="
                    getUserDealForJob(job.id)
                      ? 'bg-[#F0F7F6] border border-[#0F5C54] text-[#0F5C54]'
                      : 'bg-[#0F5C54] hover:bg-[#0B4741] text-white'
                  "
                  @click="applyToJob(job)"
                >
                  {{
                    getUserDealForJob(job.id)
                      ? 'Sudah Melamar'
                      : 'Ambil Pekerjaan'
                  }}
                </button>
              </div>
            </div>
          </article>
        </section>

        <!-- Empty State -->
        <section
          v-else
          class="rounded-xl bg-white border border-[#E5E7EB] p-8 text-center space-y-3"
        >
          <p class="text-sm font-medium text-[#111827]">
            {{
              includeOutsideRadius
                ? 'Belum ada lowongan yang sesuai dengan kata kunci atau filter saat ini.'
                : `Belum ada lowongan yang sesuai di radius ${workerPrefs.workRadiusKm} km.`
            }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2.5">
            <button
              v-if="!includeOutsideRadius"
              type="button"
              class="min-h-[44px] px-4 py-2 rounded-lg bg-[#0F5C54] text-white text-xs font-medium"
              @click="selectAllAreas"
            >
              Tampilkan Semua Area
            </button>
            <button
              type="button"
              class="min-h-[44px] px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-[#111827] text-xs font-medium"
              @click="resetFilters"
            >
              Reset Filter
            </button>
          </div>
        </section>
      </div>
    </div>

    <ReportJobModal
      :job="reportingJob"
      @close="reportingJob = null"
    />
  </div>
</template>
