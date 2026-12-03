<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  X,
} from 'lucide-vue-next'
import {
  APPRECIATION_TAG_OPTIONS,
  REPORT_REASON_OPTIONS,
  formatRupiah,
  type ApplicationStatus,
  type JobDeal,
} from '~/composables/useKerjaInState'

definePageMeta({
  middleware: 'auth',
})

const {
  jobs,
  myWorkerDeals,
  myPostedJobs,
  deals,
  checkInDeal,
  completeAndReviewDeal,
  submitDisputeReport,
  openCreateJobModal,
} = useKerjaInState()

const sectionMode = ref<'pekerja' | 'pemberi_kerja'>('pekerja')
const statusFilter = ref<'all' | 'pending' | 'locked' | 'completed'>('all')

// Modal Ulasan
const reviewModalDeal = ref<JobDeal | null>(null)
const reviewRating = ref(5)
const reviewTags = ref<string[]>(['Tepat Waktu', 'Kerja Rapi'])
const reviewComment = ref('')

// Modal Laporkan Masalah
const reportModalDeal = ref<JobDeal | null>(null)
const reportReason = ref(REPORT_REASON_OPTIONS[0]!)
const reportChronology = ref('')
const reportError = ref('')

function getJobForDeal(jobId: string) {
  return jobs.value.find(j => j.id === jobId)
}

const filteredDeals = computed(() => {
  return myWorkerDeals.value.filter((deal) => {
    if (statusFilter.value === 'pending') return deal.status === 'pending'
    if (statusFilter.value === 'locked') {
      return deal.status === 'accepted' || deal.status === 'in_progress'
    }
    if (statusFilter.value === 'completed') return deal.status === 'completed'
    return true
  })
})

function statusLabel(status: ApplicationStatus): string {
  if (status === 'pending') return 'Menunggu Persetujuan'
  if (status === 'accepted') return 'Disetujui / Deal Terkunci'
  if (status === 'in_progress') return 'Sedang Berjalan'
  if (status === 'completed') return 'Selesai'
  return 'Dibatalkan'
}

function statusPillClass(status: ApplicationStatus): string {
  if (status === 'accepted') return 'bg-[#EDF5F4] border-[#AED4CE] text-[#0F5C54]'
  if (status === 'in_progress') return 'bg-[#FDF3EE] border-[#F0BEA7] text-[#C85A32]'
  if (status === 'completed') return 'bg-[#F6F5F1] border-[#E5E2DC] text-[#1C1B18]'
  return 'bg-[#F6F5F1] border-[#E5E2DC] text-[#5C5850]'
}

function applicantsCountForJob(jobId: string): number {
  return deals.value.filter(d => d.jobId === jobId && d.status !== 'cancelled').length
}

function openReviewModal(deal: JobDeal) {
  reviewModalDeal.value = deal
  reviewRating.value = 5
  reviewTags.value = ['Tepat Waktu', 'Kerja Rapi']
  reviewComment.value = ''
}

function toggleReviewTag(tag: string) {
  if (reviewTags.value.includes(tag)) {
    reviewTags.value = reviewTags.value.filter(t => t !== tag)
  } else {
    reviewTags.value = [...reviewTags.value, tag]
  }
}

function submitReview() {
  if (!reviewModalDeal.value) return
  completeAndReviewDeal(reviewModalDeal.value.id, {
    rating: reviewRating.value,
    tags: reviewTags.value,
    comment: reviewComment.value,
  })
  reviewModalDeal.value = null
}

function openReportModal(deal: JobDeal) {
  reportModalDeal.value = deal
  reportReason.value = REPORT_REASON_OPTIONS[0]!
  reportChronology.value = ''
  reportError.value = ''
}

function submitReport() {
  if (!reportModalDeal.value) return
  if (reportChronology.value.trim().length < 8) {
    reportError.value = 'Tuliskan kronologi singkat minimal 8 karakter agar Admin dapat menindaklanjuti.'
    return
  }
  submitDisputeReport({
    dealId: reportModalDeal.value.id,
    reason: reportReason.value,
    chronology: reportChronology.value,
  })
  reportModalDeal.value = null
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
    <!-- Header Halaman -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <h1 class="text-lg sm:text-xl font-semibold text-[#1C1B18]">
          Aktivitas & Kesepakatan Kerja
        </h1>
        <p class="text-xs sm:text-sm font-normal text-[#5C5850] mt-0.5">
          Kartu Kesepakatan Digital tersimpan otomatis di perangkat untuk akses saat sinyal lemah.
        </p>
      </div>

      <!-- Switch Lamaran Saya vs Lowongan Saya -->
      <div class="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white border border-[#E5E2DC] md:min-w-[340px]">
        <button
          type="button"
          class="min-h-[44px] rounded-xl text-xs font-medium transition-colors"
          :class="
            sectionMode === 'pekerja'
              ? 'bg-[#0F5C54] text-white'
              : 'text-[#5C5850] hover:bg-[#F6F5F1]'
          "
          @click="sectionMode = 'pekerja'"
        >
          Lamaran & Deal ({{ myWorkerDeals.length }})
        </button>
        <button
          type="button"
          class="min-h-[44px] rounded-xl text-xs font-medium transition-colors"
          :class="
            sectionMode === 'pemberi_kerja'
              ? 'bg-[#0F5C54] text-white'
              : 'text-[#5C5850] hover:bg-[#F6F5F1]'
          "
          @click="sectionMode = 'pemberi_kerja'"
        >
          Lowongan Saya ({{ myPostedJobs.length }})
        </button>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- BAGIAN 1: LAMARAN & KARTU KESEPAKATAN DIGITAL PEKERJA     -->
    <!-- ========================================================= -->
    <template v-if="sectionMode === 'pekerja'">
      <!-- Filter Status -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          v-for="tab in [
            { id: 'all', label: 'Semua' },
            { id: 'pending', label: 'Menunggu' },
            { id: 'locked', label: 'Deal Terkunci' },
            { id: 'completed', label: 'Selesai' },
          ]"
          :key="tab.id"
          type="button"
          class="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          :class="
            statusFilter === tab.id
              ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
              : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
          "
          @click="statusFilter = tab.id as typeof statusFilter"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="filteredDeals.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <template v-for="deal in filteredDeals" :key="deal.id">
          <!-- KARTU STATUS MENUNGGU -->
          <article
            v-if="deal.status === 'pending'"
            class="rounded-2xl bg-white border border-[#E5E2DC] p-4 space-y-3"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="px-2.5 py-1 rounded-lg border text-[11px] font-medium"
                :class="statusPillClass(deal.status)"
              >
                {{ statusLabel(deal.status) }}
              </span>
              <span class="text-xs font-semibold text-[#C85A32]">
                {{ formatRupiah(deal.agreedWage) }}
              </span>
            </div>

            <div>
              <h2 class="text-base font-semibold text-[#1C1B18]">
                {{ getJobForDeal(deal.jobId)?.title || 'Pekerjaan Harian' }}
              </h2>
              <p class="text-xs font-normal text-[#5C5850] mt-1">
                {{ getJobForDeal(deal.jobId)?.employerName }} • {{ getJobForDeal(deal.jobId)?.publicAreaLabel }}
              </p>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-dashed border-[#E5E2DC] text-xs text-[#5C5850]">
              <span>Diajukan {{ deal.createdAt }}</span>
              <NuxtLink
                :to="`/jobs/${deal.jobId}`"
                class="font-medium text-[#0F5C54] inline-flex items-center gap-1"
              >
                <span>Detail</span>
                <ChevronRight class="w-4 h-4" />
              </NuxtLink>
            </div>
          </article>

          <!-- KARTU PERJANJIAN KERJA DIGITAL (Model Karcis / Surat Perjanjian) -->
          <article
            v-else
            class="rounded-2xl bg-white border border-[#D6D1C7] overflow-hidden"
          >
            <!-- Bagian Atas Karcis (Identitas Surat & Stempel) -->
            <div class="bg-[#FAF8F3] px-4 py-3.5 border-b border-dashed border-[#D6D1C7] relative">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-1.5 text-[11px] font-medium text-[#5C5850]">
                    <FileText class="w-3.5 h-3.5 text-[#0F5C54]" />
                    <span>KARTU KESEPAKATAN DIGITAL</span>
                  </div>
                  <div class="text-xs font-semibold text-[#1C1B18] mt-0.5 tracking-wide">
                    No. Ref: {{ deal.refNumber }}
                  </div>
                </div>

                <!-- Stempel Status -->
                <span
                  class="px-2.5 py-1 rounded-lg border text-[11px] font-semibold tracking-wide uppercase -rotate-1"
                  :class="
                    deal.status === 'accepted'
                      ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                      : deal.status === 'in_progress'
                        ? 'bg-[#FDF3EE] border-[#C85A32] text-[#C85A32]'
                        : 'bg-white border-[#1C1B18] text-[#1C1B18]'
                  "
                >
                  {{
                    deal.status === 'accepted'
                      ? 'DEAL TERKUNCI • SAH'
                      : deal.status === 'in_progress'
                        ? 'SEDANG BERJALAN'
                        : 'SELESAI • LUNAS'
                  }}
                </span>
              </div>
            </div>

            <!-- Pembatas Karcis Putus-Putus dengan Lekukan Samping -->
            <div class="relative flex items-center justify-between -mt-2 px-0 pointer-events-none">
              <span class="ticket-notch-left -ml-2" />
              <span class="ticket-notch-right -mr-2" />
            </div>

            <!-- Isi Perjanjian Kerja -->
            <div class="px-4 pb-4 pt-2 space-y-3.5">
              <div>
                <h2 class="text-base font-semibold text-[#1C1B18] leading-snug">
                  {{ getJobForDeal(deal.jobId)?.title || 'Pekerjaan Harian' }}
                </h2>
                <p class="text-xs font-normal text-[#5C5850] mt-0.5">
                  Pemberi Kerja: {{ getJobForDeal(deal.jobId)?.employerName }}
                </p>
              </div>

              <!-- Nominal Upah Terkunci & Jam Mulai -->
              <div class="grid grid-cols-2 gap-2.5">
                <div class="rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] p-3">
                  <div class="text-[11px] font-normal text-[#5C5850]">
                    Upah Terkunci
                  </div>
                  <div class="text-base font-semibold text-[#C85A32] mt-0.5">
                    {{ formatRupiah(deal.agreedWage) }}
                  </div>
                </div>
                <div class="rounded-xl bg-[#F6F5F1] border border-[#E5E2DC] p-3">
                  <div class="text-[11px] font-normal text-[#5C5850]">
                    Jadwal Mulai
                  </div>
                  <div class="text-xs font-semibold text-[#1C1B18] mt-1">
                    {{ getJobForDeal(deal.jobId)?.workDateLabel }},
                    {{ getJobForDeal(deal.jobId)?.workTimeLabel }}
                  </div>
                </div>
              </div>

              <!-- Alamat Presisi Terbuka -->
              <div class="rounded-xl bg-[#EDF5F4] border border-[#AED4CE] p-3 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-[#0F5C54] inline-flex items-center gap-1.5">
                    <MapPin class="w-4 h-4" />
                    Alamat Presisi Terbuka
                  </span>
                  <span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5C54]">
                    <ShieldCheck class="w-3.5 h-3.5" />
                    Sah
                  </span>
                </div>
                <p class="text-xs font-normal text-[#1C1B18] leading-relaxed">
                  {{ getJobForDeal(deal.jobId)?.exactAddress }}
                </p>
                <div class="flex items-center gap-1.5 text-xs font-medium text-[#0F5C54] pt-0.5">
                  <Phone class="w-3.5 h-3.5" />
                  <span>{{ getJobForDeal(deal.jobId)?.employerPhone }}</span>
                </div>
              </div>

              <!-- Poin Perjanjian Disepakati -->
              <div class="space-y-1.5">
                <div class="text-[11px] font-medium text-[#5C5850]">
                  Poin Perjanjian Kerja:
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="term in deal.agreedTerms"
                    :key="term"
                    class="px-2.5 py-1 rounded-lg bg-[#F6F5F1] border border-[#E5E2DC] text-[11px] font-normal text-[#1C1B18]"
                  >
                    ✓ {{ term }}
                  </span>
                </div>
              </div>

              <!-- Stempel Waktu Check-In / Ulasan -->
              <div
                v-if="deal.checkedInAt || deal.review"
                class="rounded-xl bg-[#FAF8F3] border border-dashed border-[#D6D1C7] p-3 space-y-1.5 text-xs"
              >
                <div v-if="deal.checkedInAt" class="flex items-center gap-1.5 text-[#0F5C54] font-medium">
                  <Clock class="w-3.5 h-3.5" />
                  <span>Tiba di lokasi: {{ deal.checkedInAt }}</span>
                </div>
                <div v-if="deal.review" class="space-y-1">
                  <div class="flex items-center gap-1 text-[#C85A32] font-medium">
                    <Star class="w-3.5 h-3.5 fill-[#C85A32]" />
                    <span>Rating {{ deal.review.rating }}/5 • "{{ deal.review.comment }}"</span>
                  </div>
                </div>
              </div>

              <!-- Tombol Aksi Karcis Kesepakatan -->
              <div class="pt-2 border-t border-dashed border-[#D6D1C7] space-y-2">
                <button
                  v-if="deal.status === 'accepted'"
                  type="button"
                  class="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  @click="checkInDeal(deal.id)"
                >
                  <MapPin class="w-4 h-4" />
                  <span>Check-In Tiba di Lokasi</span>
                </button>

                <div class="grid grid-cols-2 gap-2">
                  <button
                    v-if="deal.status === 'accepted' || deal.status === 'in_progress'"
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-xl bg-[#EDF5F4] border border-[#0F5C54] text-[#0F5C54] font-medium text-xs flex items-center justify-center gap-1.5"
                    @click="openReviewModal(deal)"
                  >
                    <CheckCircle2 class="w-4 h-4 shrink-0" />
                    <span>Selesaikan & Ulas</span>
                  </button>

                  <button
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-xl border border-[#F0BEA7] bg-[#FDF3EE] text-[#C85A32] font-medium text-xs flex items-center justify-center gap-1.5"
                    :class="deal.status === 'completed' ? 'col-span-2' : ''"
                    @click="openReportModal(deal)"
                  >
                    <AlertTriangle class="w-4 h-4 shrink-0" />
                    <span>Laporkan Masalah</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </template>
      </div>

      <div
        v-else
        class="rounded-2xl bg-white border border-[#E5E2DC] p-6 text-center space-y-3"
      >
        <p class="text-sm font-medium text-[#1C1B18]">
          Belum ada aktivitas pada kategori ini.
        </p>
        <NuxtLink
          to="/"
          class="inline-flex min-h-[44px] px-4 py-2 rounded-xl bg-[#0F5C54] text-white text-xs font-medium items-center"
        >
          Cari Lowongan Terdekat
        </NuxtLink>
      </div>
    </template>

    <!-- ========================================================= -->
    <!-- BAGIAN 2: LOWONGAN YANG SAYA TAWARKAN (PEMBERI KERJA)     -->
    <!-- ========================================================= -->
    <template v-else>
      <div v-if="myPostedJobs.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <article
          v-for="myJob in myPostedJobs"
          :key="myJob.id"
          class="rounded-2xl bg-white border border-[#E5E2DC] p-4 space-y-3"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-1 rounded-lg bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] text-[11px] font-medium">
              {{ myJob.category }}
            </span>
            <span class="text-xs font-medium text-[#C85A32]">
              {{ applicantsCountForJob(myJob.id) }} Pelamar
            </span>
          </div>

          <div>
            <h2 class="text-base font-semibold text-[#1C1B18]">
              {{ myJob.title }}
            </h2>
            <p class="text-xs font-normal text-[#5C5850] mt-1">
              {{ formatRupiah(myJob.wagePerPerson) }} • {{ myJob.durationHours }} Jam • {{ myJob.workDateLabel }}, {{ myJob.workTimeLabel }}
            </p>
          </div>

          <NuxtLink
            :to="`/jobs/${myJob.id}`"
            class="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs flex items-center justify-center gap-1.5"
          >
            <Briefcase class="w-4 h-4" />
            <span>Buka Detail & Kunci Kesepakatan Pelamar</span>
          </NuxtLink>
        </article>
      </div>

      <div
        v-else
        class="rounded-2xl bg-white border border-[#E5E2DC] p-6 text-center space-y-3"
      >
        <p class="text-sm font-medium text-[#1C1B18]">
          Anda belum menawarkan pekerjaan harian.
        </p>
        <button
          type="button"
          class="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F5C54] text-white text-xs font-medium"
          @click="openCreateJobModal"
        >
          Tawarkan Kerja Sekarang
        </button>
      </div>
    </template>

    <!-- MODAL SELESAIKAN & BERI ULASAN -->
    <Teleport to="body">
      <div
        v-if="reviewModalDeal"
        class="fixed inset-0 z-50 bg-[#1C1B18]/50 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        @click.self="reviewModalDeal = null"
      >
        <div class="w-full md:max-w-xl bg-white rounded-t-2xl md:rounded-2xl md:my-auto border border-[#E5E2DC] px-5 pt-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-[#1C1B18]">
                Selesaikan & Beri Ulasan
              </h2>
              <p class="text-xs font-normal text-[#5C5850]">
                Ref {{ reviewModalDeal.refNumber }}
              </p>
            </div>
            <button
              type="button"
              class="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-[#F6F5F1]"
              @click="reviewModalDeal = null"
            >
              <X class="w-5 h-5 text-[#5C5850]" />
            </button>
          </div>

          <div class="space-y-2">
            <label class="block text-xs font-medium text-[#1C1B18]">
              Nilai Pengalaman Kerja (1–5 Bintang)
            </label>
            <div class="flex items-center gap-2">
              <button
                v-for="star in [1, 2, 3, 4, 5]"
                :key="star"
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center transition-colors"
                :class="
                  star <= reviewRating
                    ? 'bg-[#FDF3EE] border-[#C85A32]'
                    : 'bg-white border-[#E5E2DC]'
                "
                @click="reviewRating = star"
              >
                <Star
                  class="w-5 h-5"
                  :class="star <= reviewRating ? 'fill-[#C85A32] text-[#C85A32]' : 'text-[#C5C0B6]'"
                />
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <label class="block text-xs font-medium text-[#1C1B18]">
              Pilih Tag Apresiasi
            </label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="tag in APPRECIATION_TAG_OPTIONS"
                :key="tag"
                type="button"
                class="min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors"
                :class="
                  reviewTags.includes(tag)
                    ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                    : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
                "
                @click="toggleReviewTag(tag)"
              >
                {{ tag }}
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Catatan Singkat (Opsional)
            </label>
            <textarea
              v-model="reviewComment"
              rows="2"
              placeholder="Contoh: Pembayaran lancar sesuai kesepakatan dan tuan rumah ramah."
              class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E2DC] text-xs font-normal text-[#1C1B18]"
            />
          </div>

          <button
            type="button"
            class="w-full min-h-[46px] rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm"
            @click="submitReview"
          >
            Simpan & Selesaikan Pekerjaan
          </button>
        </div>
      </div>
    </Teleport>

    <!-- MODAL LAPORKAN MASALAH -->
    <Teleport to="body">
      <div
        v-if="reportModalDeal"
        class="fixed inset-0 z-50 bg-[#1C1B18]/50 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        @click.self="reportModalDeal = null"
      >
        <div class="w-full md:max-w-xl bg-white rounded-t-2xl md:rounded-2xl md:my-auto border border-[#E5E2DC] px-5 pt-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-[#1C1B18]">
                Laporkan Masalah Kerja
              </h2>
              <p class="text-xs font-normal text-[#5C5850]">
                Ref {{ reportModalDeal.refNumber }} • Akan ditinjau Admin KerjaIn
              </p>
            </div>
            <button
              type="button"
              class="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-[#F6F5F1]"
              @click="reportModalDeal = null"
            >
              <X class="w-5 h-5 text-[#5C5850]" />
            </button>
          </div>

          <div
            v-if="reportError"
            class="rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] px-3 py-2 text-xs font-medium text-[#C85A32]"
          >
            {{ reportError }}
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Jenis Masalah
            </label>
            <select
              v-model="reportReason"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] text-xs font-medium text-[#1C1B18]"
            >
              <option
                v-for="reason in REPORT_REASON_OPTIONS"
                :key="reason"
                :value="reason"
              >
                {{ reason }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Kronologi Kejadian
            </label>
            <textarea
              v-model="reportChronology"
              rows="3"
              placeholder="Jelaskan urutan kejadian, jam, dan kendala yang dialami..."
              class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E2DC] text-xs font-normal text-[#1C1B18]"
            />
          </div>

          <button
            type="button"
            class="w-full min-h-[46px] rounded-xl bg-[#C85A32] hover:bg-[#A84824] text-white font-medium text-sm"
            @click="submitReport"
          >
            Kirim Laporan ke Admin KerjaIn
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
