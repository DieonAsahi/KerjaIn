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
  UserCheck,
  X,
} from 'lucide-vue-next'
import {
  APPRECIATION_TAG_OPTIONS,
  REPORT_REASON_OPTIONS,
  WORKER_REVIEW_TAG_OPTIONS,
  formatRupiah,
  formatWageWithUnit,
  type ApplicationStatus,
  type JobDeal,
} from '~/composables/useKerjaInState'

definePageMeta({
  middleware: 'auth',
})

const {
  currentUser,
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

const reviewModalDeal = ref<JobDeal | null>(null)
const reviewRating = ref(5)
const reviewTags = ref<string[]>(['Tepat Waktu', 'Kerja Rapi'])
const reviewComment = ref('')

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

const isEmployerReviewingWorker = computed(
  () => Boolean(reviewModalDeal.value && reviewModalDeal.value.workerId !== currentUser.value.id),
)

const activeReviewTagOptions = computed(() =>
  isEmployerReviewingWorker.value ? WORKER_REVIEW_TAG_OPTIONS : APPRECIATION_TAG_OPTIONS,
)

function statusLabel(status: ApplicationStatus): string {
  if (status === 'pending') return 'Menunggu Persetujuan'
  if (status === 'accepted') return 'Disetujui / Deal Terkunci'
  if (status === 'in_progress') return 'Sedang Berjalan'
  if (status === 'completed') return 'Selesai • Lunas'
  return 'Dibatalkan'
}

function statusPillClass(status: ApplicationStatus): string {
  if (status === 'accepted') return 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
  if (status === 'in_progress') return 'bg-[#F8F8F6] border-[#0F5C54] text-[#0F5C54]'
  if (status === 'completed') return 'bg-[#F8F8F6] border-[#E5E7EB] text-[#111827]'
  return 'bg-[#F8F8F6] border-[#E5E7EB] text-[#6B7280]'
}

function getActiveDealsForPostedJob(jobId: string) {
  return deals.value.filter(
    d =>
      d.jobId === jobId &&
      (d.status === 'accepted' || d.status === 'in_progress' || d.status === 'completed'),
  )
}

function getPendingApplicantsCount(jobId: string): number {
  return deals.value.filter(d => d.jobId === jobId && d.status === 'pending').length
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
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
    <!-- Header Halaman -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <h1 class="text-lg sm:text-xl font-semibold text-[#111827]">
          Aktivitas & Kesepakatan Kerja
        </h1>
        <p class="text-xs sm:text-sm font-normal text-[#6B7280] mt-0.5">
          Kartu Kesepakatan Digital tersimpan otomatis di perangkat untuk akses saat sinyal lemah.
        </p>
      </div>

      <!-- 2 Tab Peran Utama: Pekerjaan Saya vs Lowongan Saya -->
      <div
        role="tablist"
        aria-label="Pilih peran aktivitas"
        class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white border border-[#E5E7EB] md:min-w-[340px]"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="sectionMode === 'pekerja'"
          class="min-h-[44px] px-3 rounded-lg text-xs font-medium transition-colors tabular-nums"
          :class="
            sectionMode === 'pekerja'
              ? 'bg-[#0F5C54] text-white font-semibold'
              : 'text-[#6B7280] hover:bg-[#F8F8F6] hover:text-[#111827]'
          "
          @click="sectionMode = 'pekerja'"
        >
          Pekerjaan Saya ({{ myWorkerDeals.length }})
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="sectionMode === 'pemberi_kerja'"
          class="min-h-[44px] px-3 rounded-lg text-xs font-medium transition-colors tabular-nums"
          :class="
            sectionMode === 'pemberi_kerja'
              ? 'bg-[#0F5C54] text-white font-semibold'
              : 'text-[#6B7280] hover:bg-[#F8F8F6] hover:text-[#111827]'
          "
          @click="sectionMode = 'pemberi_kerja'"
        >
          Lowongan Saya ({{ myPostedJobs.length }})
        </button>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- BAGIAN 1: PEKERJAAN SAYA (SEBAGAI PEKERJA)                -->
    <!-- ========================================================= -->
    <template v-if="sectionMode === 'pekerja'">
      <!-- Filter Status -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          v-for="tab in [
            { id: 'all', label: 'Semua' },
            { id: 'pending', label: 'Menunggu' },
            { id: 'locked', label: 'Deal Terkunci' },
            { id: 'completed', label: 'Selesai • Lunas' },
          ]"
          :key="tab.id"
          type="button"
          class="min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          :class="
            statusFilter === tab.id
              ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
              : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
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
            class="rounded-xl bg-white border border-[#E5E7EB] p-5 space-y-3 transition-all duration-200 hover:border-[#0F5C54]/35 hover:shadow-[0_2px_12px_rgba(15,92,84,0.06)]"
          >
            <div class="flex items-center justify-between gap-2">
              <span
                class="px-2.5 py-1 rounded-md border text-[11px] font-medium"
                :class="statusPillClass(deal.status)"
              >
                {{ statusLabel(deal.status) }}
              </span>
              <span class="text-xs font-semibold text-[#0F5C54] tabular-nums">
                {{ formatRupiah(deal.agreedWage) }}
              </span>
            </div>

            <div>
              <h2 class="text-base font-semibold text-[#111827]">
                {{ getJobForDeal(deal.jobId)?.title || 'Pekerjaan Harian' }}
              </h2>
              <p class="text-xs font-normal text-[#6B7280] mt-1">
                {{ getJobForDeal(deal.jobId)?.employerName }} • {{ getJobForDeal(deal.jobId)?.publicAreaLabel }}
              </p>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-dashed border-[#E5E7EB] text-xs text-[#6B7280]">
              <span>Diajukan {{ deal.createdAt }}</span>
              <NuxtLink
                :to="`/jobs/${deal.jobId}`"
                class="font-medium text-[#0F5C54] inline-flex items-center gap-1 min-h-[44px] px-2 hover:underline"
              >
                <span>Detail</span>
                <ChevronRight class="w-4 h-4" />
              </NuxtLink>
            </div>
          </article>

          <!-- KARTU PERJANJIAN KERJA DIGITAL (Model Karcis / Surat Perjanjian) -->
          <article
            v-else
            class="rounded-xl bg-white border border-[#E5E7EB] overflow-hidden transition-all duration-200 hover:border-[#0F5C54]/35 hover:shadow-[0_2px_12px_rgba(15,92,84,0.06)]"
          >
            <!-- Bagian Atas Karcis (Identitas Surat & Stempel) -->
            <div class="bg-[#F8F8F6] px-5 py-4 border-b border-dashed border-[#E5E7EB] relative">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-1.5 text-[11px] font-medium text-[#6B7280]">
                    <FileText class="w-3.5 h-3.5 text-[#0F5C54]" />
                    <span>KARTU KESEPAKATAN DIGITAL</span>
                  </div>
                  <div class="text-xs font-semibold text-[#111827] mt-0.5 tracking-wide tabular-nums">
                    No. Ref: {{ deal.refNumber }}
                  </div>
                </div>

                <!-- Stempel Status -->
                <span
                  class="px-2.5 py-1 rounded-md border text-[11px] font-semibold tracking-wide uppercase"
                  :class="
                    deal.status === 'accepted'
                      ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
                      : deal.status === 'in_progress'
                        ? 'bg-white border-[#0F5C54] text-[#0F5C54]'
                        : 'bg-[#F0F7F6] border-[#0F5C54]/30 text-[#0F5C54]'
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

            <!-- Pembatas Karcis Putus-Putus Atas dengan Lekukan Samping -->
            <div class="relative flex items-center justify-between -mt-2 px-0 pointer-events-none">
              <span class="ticket-notch-left -ml-2" />
              <span class="ticket-notch-right -mr-2" />
            </div>

            <!-- Isi Perjanjian Kerja -->
            <div class="px-5 pt-2 pb-4 space-y-4">
              <div>
                <h2 class="text-base font-semibold text-[#111827] leading-snug">
                  {{ getJobForDeal(deal.jobId)?.title || 'Pekerjaan Harian' }}
                </h2>
                <p class="text-xs font-normal text-[#6B7280] mt-0.5">
                  Pemberi Kerja: {{ getJobForDeal(deal.jobId)?.employerName }}
                </p>
              </div>

              <!-- Nominal Upah Terkunci & Jam Mulai -->
              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3">
                  <div class="text-[11px] font-normal text-[#6B7280]">
                    Upah Terkunci
                  </div>
                  <div class="text-base font-semibold text-[#0F5C54] mt-0.5 tabular-nums">
                    {{ formatRupiah(deal.agreedWage) }}
                  </div>
                </div>
                <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3">
                  <div class="text-[11px] font-normal text-[#6B7280]">
                    Jadwal Mulai
                  </div>
                  <div class="text-xs font-semibold text-[#111827] mt-1 tabular-nums">
                    {{ getJobForDeal(deal.jobId)?.workDateLabel }},
                    {{ getJobForDeal(deal.jobId)?.workTimeLabel }}
                  </div>
                </div>
              </div>

              <!-- Alamat Presisi Terbuka -->
              <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3.5 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-[#111827] inline-flex items-center gap-1.5">
                    <MapPin class="w-4 h-4 text-[#0F5C54]" />
                    Alamat Presisi Terbuka
                  </span>
                  <span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5C54]">
                    <ShieldCheck class="w-3.5 h-3.5" />
                    Sah
                  </span>
                </div>
                <p class="text-xs font-normal text-[#111827] leading-relaxed">
                  {{ getJobForDeal(deal.jobId)?.exactAddress }}
                </p>
                <div class="flex items-center gap-1.5 text-xs font-medium text-[#0F5C54] pt-0.5 tabular-nums">
                  <Phone class="w-3.5 h-3.5" />
                  <span>{{ getJobForDeal(deal.jobId)?.employerPhone }}</span>
                </div>
              </div>

              <!-- Poin Perjanjian Disepakati -->
              <div class="space-y-1.5">
                <div class="text-[11px] font-medium text-[#6B7280]">
                  Poin Perjanjian Kerja:
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="term in deal.agreedTerms"
                    :key="term"
                    class="px-2.5 py-1 rounded-md bg-[#F8F8F6] border border-[#E5E7EB] text-[11px] font-normal text-[#111827]"
                  >
                    ✓ {{ term }}
                  </span>
                </div>
              </div>

              <!-- Stempel Waktu Check-In / Ulasan -->
              <div
                v-if="deal.checkedInAt || deal.review"
                class="rounded-lg bg-[#F8F8F6] border border-dashed border-[#E5E7EB] p-3 space-y-1.5 text-xs"
              >
                <div v-if="deal.checkedInAt" class="flex items-center gap-1.5 text-[#0F5C54] font-medium tabular-nums">
                  <Clock class="w-3.5 h-3.5 shrink-0" />
                  <span>Tiba di lokasi: {{ deal.checkedInAt }}</span>
                </div>
                <div v-if="deal.review" class="flex items-start gap-1.5 text-[#111827] font-medium tabular-nums">
                  <Star class="w-3.5 h-3.5 fill-[#0F5C54] text-[#0F5C54] shrink-0 mt-0.5" />
                  <span>Rating {{ deal.review.rating }}/5 • "{{ deal.review.comment }}"</span>
                </div>
              </div>
            </div>

            <!-- Garis Potong Karcis Bawah + Lekukan Samping -->
            <div class="relative border-t border-dashed border-[#E5E7EB]">
              <span class="ticket-notch-left absolute -top-2 -left-2 pointer-events-none" />
              <span class="ticket-notch-right absolute -top-2 -right-2 pointer-events-none" />
            </div>

            <!-- Footer Aksi Karcis -->
            <div class="px-5 py-4 space-y-2.5">
              <template v-if="deal.status !== 'completed'">
                <button
                  v-if="deal.status === 'accepted'"
                  type="button"
                  class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  @click="checkInDeal(deal.id)"
                >
                  <MapPin class="w-4 h-4" />
                  <span>Check-In Tiba di Lokasi</span>
                </button>

                <div class="grid grid-cols-2 gap-2">
                  <button
                    v-if="deal.status === 'accepted' || deal.status === 'in_progress'"
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-lg bg-[#F0F7F6] border border-[#0F5C54] text-[#0F5C54] font-medium text-xs flex items-center justify-center gap-1.5"
                    @click="openReviewModal(deal)"
                  >
                    <CheckCircle2 class="w-4 h-4 shrink-0" />
                    <span>Selesaikan & Ulas</span>
                  </button>

                  <button
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
                    @click="openReportModal(deal)"
                  >
                    <AlertTriangle class="w-4 h-4 shrink-0" />
                    <span>Laporkan Masalah</span>
                  </button>
                </div>
              </template>

              <!-- Untuk Status SELESAI • LUNAS: Tautan Teks Halus di Pojok Bawah -->
              <div
                v-else
                class="flex items-center justify-between gap-2 text-xs"
              >
                <span class="text-[#6B7280] inline-flex items-center gap-1.5">
                  <CheckCircle2 class="w-3.5 h-3.5 text-[#0F5C54]" />
                  <span>Pembayaran & kesepakatan selesai</span>
                </span>

                <button
                  type="button"
                  class="text-xs text-[#6B7280] hover:text-red-600 inline-flex items-center gap-1 min-h-[44px] px-1 transition-colors shrink-0"
                  @click="openReportModal(deal)"
                >
                  <AlertTriangle class="w-3.5 h-3.5 shrink-0" />
                  <span>Laporkan Masalah</span>
                </button>
              </div>
            </div>
          </article>
        </template>
      </div>

      <div
        v-else
        class="rounded-xl bg-white border border-[#E5E7EB] p-8 text-center space-y-3"
      >
        <p class="text-sm font-medium text-[#111827]">
          Belum ada aktivitas pada kategori ini.
        </p>
        <NuxtLink
          to="/"
          class="inline-flex min-h-[44px] px-4 py-2 rounded-lg bg-[#0F5C54] text-white text-xs font-medium items-center"
        >
          Cari Lowongan Terdekat
        </NuxtLink>
      </div>
    </template>

    <!-- ========================================================= -->
    <!-- BAGIAN 2: LOWONGAN SAYA (SEBAGAI PEMBERI KERJA)           -->
    <!-- ========================================================= -->
    <template v-else>
      <div v-if="myPostedJobs.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <article
          v-for="myJob in myPostedJobs"
          :key="myJob.id"
          class="rounded-xl bg-white border border-[#E5E7EB] p-5 space-y-4 transition-all duration-200 hover:border-[#0F5C54]/35 hover:shadow-[0_2px_12px_rgba(15,92,84,0.06)]"
        >
          <!-- Header Lowongan Diposting -->
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="px-2.5 py-1 rounded-md bg-[#F8F8F6] border border-[#E5E7EB] text-[#6B7280] text-[11px] font-medium">
                {{ myJob.category }}
              </span>
              <span
                class="text-xs font-medium tabular-nums"
                :class="myJob.status === 'completed' ? 'text-[#0F5C54]' : 'text-[#6B7280]'"
              >
                {{
                  myJob.status === 'completed'
                    ? 'Selesai • Lunas'
                    : `${getPendingApplicantsCount(myJob.id)} Pelamar Menunggu`
                }}
              </span>
            </div>

            <div>
              <h2 class="text-base font-semibold text-[#111827]">
                {{ myJob.title }}
              </h2>
              <p class="text-xs font-normal text-[#6B7280] mt-1 tabular-nums">
                {{ formatWageWithUnit(myJob.wagePerPerson, myJob.wageUnit) }} • {{ myJob.durationHours }} Jam • {{ myJob.workDateLabel }}, {{ myJob.workTimeLabel }}
              </p>
            </div>
          </div>

          <!-- Daftar Pekerja Diterima / Sedang Bekerja / Selesai -->
          <div
            v-if="getActiveDealsForPostedJob(myJob.id).length > 0"
            class="space-y-3 pt-2 border-t border-dashed border-[#E5E7EB]"
          >
            <div class="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
              <UserCheck class="w-4 h-4 text-[#0F5C54]" />
              <span>Pekerja Terpilih</span>
            </div>

            <div
              v-for="workerDeal in getActiveDealsForPostedJob(myJob.id)"
              :key="workerDeal.id"
              class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-4 space-y-3"
            >
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-sm font-semibold text-[#111827]">
                      {{ workerDeal.workerName }}
                    </span>
                    <span
                      v-if="workerDeal.workerKtpStatus === 'verified'"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F0F7F6] border border-[#0F5C54]/30 text-[11px] font-medium text-[#0F5C54]"
                    >
                      <ShieldCheck class="w-3 h-3" />
                      <span>KTP Terverifikasi</span>
                    </span>
                  </div>

                  <div class="text-xs text-[#6B7280] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span
                      class="font-medium"
                      :class="workerDeal.checkedInAt ? 'text-[#0F5C54]' : 'text-[#6B7280]'"
                    >
                      {{ workerDeal.checkedInAt ? `Check-In: ${workerDeal.checkedInAt}` : 'Menunggu Check-In lokasi' }}
                    </span>
                    <span>•</span>
                    <span>Ref {{ workerDeal.refNumber }}</span>
                  </div>
                </div>

                <div class="text-right shrink-0">
                  <div class="text-sm font-semibold text-[#0F5C54] tabular-nums">
                    {{ formatRupiah(workerDeal.agreedWage) }}
                  </div>
                  <div class="text-[11px] font-medium text-[#6B7280]">
                    {{
                      workerDeal.status === 'completed'
                        ? 'Selesai • Lunas'
                        : workerDeal.status === 'in_progress'
                          ? 'Sedang Bekerja'
                          : 'Deal Terkunci'
                    }}
                  </div>
                </div>
              </div>

              <!-- Tombol Utama Konfirmasi Selesai & Ulas Pekerja -->
              <button
                v-if="workerDeal.status === 'accepted' || workerDeal.status === 'in_progress'"
                type="button"
                class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                @click="openReviewModal(workerDeal)"
              >
                <CheckCircle2 class="w-4 h-4 shrink-0" />
                <span>Konfirmasi Selesai & Ulas Pekerja</span>
              </button>

              <!-- Ulasan yang Sudah Dikirim Pemberi Kerja -->
              <div
                v-else-if="workerDeal.review"
                class="rounded-lg bg-white border border-[#E5E7EB] p-3 space-y-2"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5C54] tabular-nums">
                    <Star class="w-3.5 h-3.5 fill-[#0F5C54] text-[#0F5C54]" />
                    <span>Rating {{ workerDeal.review.rating }}.0 / 5.0 • Selesai • Lunas</span>
                  </span>
                  <span class="text-[11px] text-[#6B7280] tabular-nums">
                    {{ workerDeal.review.submittedAt }}
                  </span>
                </div>
                <p class="text-xs text-[#111827] leading-relaxed">
                  "{{ workerDeal.review.comment }}"
                </p>
                <div v-if="workerDeal.review.tags.length > 0" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="tag in workerDeal.review.tags"
                    :key="tag"
                    class="px-2 py-0.5 rounded-md bg-[#F8F8F6] border border-[#E5E7EB] text-[11px] font-medium text-[#0F5C54]"
                  >
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <NuxtLink
            :to="`/jobs/${myJob.id}`"
            class="w-full min-h-[44px] px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <Briefcase class="w-4 h-4 text-[#0F5C54]" />
            <span>Lihat Detail & Pelamar Lowongan</span>
          </NuxtLink>
        </article>
      </div>

      <div
        v-else
        class="rounded-xl bg-white border border-[#E5E7EB] p-8 text-center space-y-3"
      >
        <p class="text-sm font-medium text-[#111827]">
          Anda belum menawarkan pekerjaan harian.
        </p>
        <button
          type="button"
          class="min-h-[44px] px-4 py-2 rounded-lg bg-[#0F5C54] text-white text-xs font-medium"
          @click="openCreateJobModal"
        >
          Tawarkan Kerja Sekarang
        </button>
      </div>
    </template>

    <!-- MODAL ULASAN (PEKERJA ATAU PEMBERI KERJA) -->
    <Teleport to="body">
      <div
        v-if="reviewModalDeal"
        class="fixed inset-0 z-50 bg-[#111827]/40 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        @click.self="reviewModalDeal = null"
      >
        <div class="w-full max-h-[92dvh] md:max-w-2xl md:rounded-2xl md:max-h-[88vh] bg-white rounded-t-2xl border border-[#E5E7EB] flex flex-col overflow-hidden">
          <!-- Header Sticky -->
          <div class="px-4 sm:px-6 py-3.5 border-b border-[#E5E7EB] bg-white shrink-0">
            <div class="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-2 md:hidden" />
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-semibold text-[#111827]">
                  {{ isEmployerReviewingWorker ? 'Konfirmasi Selesai & Ulas Pekerja' : 'Selesaikan & Beri Ulasan' }}
                </h2>
                <p class="text-xs text-[#6B7280] mt-0.5 leading-relaxed tabular-nums">
                  {{ isEmployerReviewingWorker ? `${reviewModalDeal.workerName} • ` : '' }}Ref {{ reviewModalDeal.refNumber }}
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center hover:bg-[#F8F8F6]"
                aria-label="Tutup modal ulasan"
                @click="reviewModalDeal = null"
              >
                <X class="w-5 h-5 text-[#6B7280]" />
              </button>
            </div>
          </div>

          <!-- Body Scrollable -->
          <div class="px-4 sm:px-6 py-4 overflow-y-auto space-y-4 bg-[#F8F8F6] flex-1">
            <div class="bg-white rounded-xl border border-[#E5E7EB] p-5 sm:p-6 space-y-4">
              <div>
                <label class="block text-sm font-medium text-[#111827] mb-1.5">
                  {{ isEmployerReviewingWorker ? 'Rating Pekerja (1–5 Bintang)' : 'Nilai Pengalaman Kerja (1–5 Bintang)' }}
                </label>
                <div class="flex items-center gap-2">
                  <button
                    v-for="star in [1, 2, 3, 4, 5]"
                    :key="star"
                    type="button"
                    class="min-w-[44px] min-h-[44px] rounded-lg border flex items-center justify-center transition-colors"
                    :class="
                      star <= reviewRating
                        ? 'bg-[#F0F7F6] border-[#0F5C54]'
                        : 'bg-white border-[#E5E7EB]'
                    "
                    @click="reviewRating = star"
                  >
                    <Star
                      class="w-5 h-5"
                      :class="star <= reviewRating ? 'fill-[#0F5C54] text-[#0F5C54]' : 'text-gray-300'"
                    />
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-[#111827] mb-1.5">
                  {{ isEmployerReviewingWorker ? 'Tag Apresiasi Pekerja' : 'Pilih Tag Apresiasi' }}
                </label>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="tag in activeReviewTagOptions"
                    :key="tag"
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium transition-colors"
                    :class="
                      reviewTags.includes(tag)
                        ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                        : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
                    "
                    @click="toggleReviewTag(tag)"
                  >
                    {{ tag }}
                  </button>
                </div>
              </div>

              <div>
                <label for="rev-comment" class="block text-sm font-medium text-[#111827] mb-1.5">
                  Catatan Singkat (Opsional)
                </label>
                <textarea
                  id="rev-comment"
                  v-model="reviewComment"
                  rows="2"
                  :placeholder="
                    isEmployerReviewingWorker
                      ? 'Contoh: Pengecatan rapi, datang tepat waktu, dan alat dikembalikan bersih.'
                      : 'Contoh: Pembayaran lancar sesuai kesepakatan dan tuan rumah ramah.'
                  "
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
                />
              </div>
            </div>
          </div>

          <!-- Footer Sticky -->
          <div class="px-4 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-[#E5E7EB] bg-white shrink-0">
            <button
              type="button"
              class="w-full min-h-[44px] rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm transition-colors"
              @click="submitReview"
            >
              {{ isEmployerReviewingWorker ? 'Konfirmasi Selesai & Kirim Ulasan' : 'Simpan & Selesaikan Pekerjaan' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- MODAL LAPORKAN MASALAH -->
    <Teleport to="body">
      <div
        v-if="reportModalDeal"
        class="fixed inset-0 z-50 bg-[#111827]/40 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        @click.self="reportModalDeal = null"
      >
        <div class="w-full max-h-[92dvh] md:max-w-2xl md:rounded-2xl md:max-h-[88vh] bg-white rounded-t-2xl border border-[#E5E7EB] flex flex-col overflow-hidden">
          <!-- Header Sticky -->
          <div class="px-4 sm:px-6 py-3.5 border-b border-[#E5E7EB] bg-white shrink-0">
            <div class="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-2 md:hidden" />
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-semibold text-[#111827]">
                  Laporkan Masalah Kerja
                </h2>
                <p class="text-xs text-[#6B7280] mt-0.5 leading-relaxed tabular-nums">
                  Ref {{ reportModalDeal.refNumber }} • Akan ditinjau Admin KerjaIn
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center hover:bg-[#F8F8F6]"
                aria-label="Tutup modal laporan"
                @click="reportModalDeal = null"
              >
                <X class="w-5 h-5 text-[#6B7280]" />
              </button>
            </div>
          </div>

          <!-- Body Scrollable -->
          <div class="px-4 sm:px-6 py-4 overflow-y-auto space-y-4 bg-[#F8F8F6] flex-1">
            <div
              v-if="reportError"
              role="alert"
              class="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {{ reportError }}
            </div>

            <div class="bg-white rounded-xl border border-[#E5E7EB] p-5 sm:p-6 space-y-4">
              <div>
                <label for="rep-deal-reason" class="block text-sm font-medium text-[#111827] mb-1.5">
                  Jenis Masalah
                </label>
                <select
                  id="rep-deal-reason"
                  v-model="reportReason"
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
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
                <label for="rep-deal-chronology" class="block text-sm font-medium text-[#111827] mb-1.5">
                  Kronologi Kejadian
                </label>
                <textarea
                  id="rep-deal-chronology"
                  v-model="reportChronology"
                  rows="3"
                  placeholder="Jelaskan urutan kejadian, jam, dan kendala yang dialami..."
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
                />
                <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Minimal 8 karakter agar Admin dapat memverifikasi kronologi.
                </p>
              </div>
            </div>
          </div>

          <!-- Footer Sticky -->
          <div class="px-4 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-[#E5E7EB] bg-white shrink-0">
            <button
              type="button"
              class="w-full min-h-[44px] rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium text-sm transition-colors"
              @click="submitReport"
            >
              Kirim Laporan ke Admin KerjaIn
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
