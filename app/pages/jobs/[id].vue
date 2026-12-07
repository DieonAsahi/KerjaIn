<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Star,
  Unlock,
  Users,
} from 'lucide-vue-next'
import {
  formatDistanceKm,
  formatWageWithUnit,
  type JobPosting,
} from '~/composables/useKerjaInState'

definePageMeta({
  middleware: 'auth',
})

const route = useRoute()
const router = useRouter()

const {
  currentUser,
  jobs,
  deals,
  getUserDealForJob,
  applyToJob,
  acceptApplicantDeal,
  openOrCreateChatForJob,
} = useKerjaInState()

const JOB_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/
const rawJobId = computed(() => String(route.params.id || '').trim())
const isValidJobIdFormat = computed(() => JOB_ID_PATTERN.test(rawJobId.value))
const jobId = computed(() => (isValidJobIdFormat.value ? rawJobId.value : ''))
const job = computed(() =>
  jobId.value ? jobs.value.find(j => j.id === jobId.value) : undefined,
)

const workerNote = ref('')
const previewEmployerMode = ref(false)
const reportingJob = ref<JobPosting | null>(null)

const isOwner = computed(
  () => job.value?.employerId === currentUser.value.id || previewEmployerMode.value,
)

const userDeal = computed(() =>
  job.value ? getUserDealForJob(job.value.id) : undefined,
)

const isExactAddressUnlocked = computed(() => {
  if (!job.value) return false
  if (job.value.employerId === currentUser.value.id) return true
  const status = userDeal.value?.status
  return status === 'accepted' || status === 'in_progress' || status === 'completed'
})

const jobApplicants = computed(() =>
  deals.value.filter(
    d => d.jobId === jobId.value && d.status !== 'cancelled',
  ),
)

function handleChat() {
  if (!job.value) return
  openOrCreateChatForJob(job.value)
  router.push('/obrolan')
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
    <!-- Navigasi Kembali -->
    <div class="flex items-center justify-between gap-2">
      <NuxtLink
        to="/beranda"
        class="min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#E4E4E7] hover:bg-[#F5F4F0] text-[#111827] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Kembali</span>
      </NuxtLink>

      <button
        v-if="job && job.employerId !== currentUser.id"
        type="button"
        class="min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors"
        :class="
          previewEmployerMode
            ? 'bg-[#F0F7F6] border-[#18181B] text-[#18181B]'
            : 'bg-white border-[#E4E4E7] text-[#6B7280] hover:bg-[#F5F4F0]'
        "
        @click="previewEmployerMode = !previewEmployerMode"
      >
        {{ previewEmployerMode ? 'Tampilan Pemberi Kerja: Aktif' : 'Lihat Tampilan Pemberi Kerja' }}
      </button>
    </div>

    <!-- Jika Lowongan Ditemukan -->
    <div v-if="job" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section
        class="rounded-xl bg-white border border-[#E4E4E7] p-5 space-y-4"
        :class="isOwner ? 'lg:col-span-7' : 'lg:col-span-8 lg:col-start-3'"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-md bg-[#F5F4F0] border border-[#E4E4E7] text-[#6B7280] text-xs font-medium">
            {{ job.category }}
          </span>
          <span class="text-xs font-medium text-[#6B7280]">
            Ref {{ job.refCode }} • {{ job.status === 'filled' ? 'Kuota Terpenuhi' : job.status === 'completed' ? 'Selesai' : 'Masih Dibuka' }}
          </span>
        </div>

        <div>
          <h1 class="text-lg font-semibold text-[#111827] leading-snug">
            {{ job.title }}
          </h1>
          <p class="text-xs sm:text-sm font-normal text-[#6B7280] mt-1.5 leading-relaxed">
            {{ job.description }}
          </p>
        </div>

        <!-- Ringkasan Upah & Jadwal -->
        <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-normal text-[#6B7280]">
              Upah Bersih per Pekerja
            </span>
            <span
              v-if="job.isNegotiable"
              class="text-[11px] font-medium text-[#18181B]"
            >
              Bisa diskusi di chat
            </span>
          </div>
          <div class="text-lg font-semibold text-[#18181B] tabular-nums">
            {{ formatWageWithUnit(job.wagePerPerson, job.wageUnit) }}
            <span class="text-xs font-medium text-[#111827] tabular-nums">
              • Estimasi {{ job.durationHours }} Jam
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs text-[#111827]">
          <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3 space-y-1">
            <div class="text-[11px] text-[#6B7280] flex items-center gap-1">
              <Navigation class="w-3.5 h-3.5 text-[#18181B]" />
              Jarak
            </div>
            <div class="font-medium">{{ formatDistanceKm(job.distanceKm) }}</div>
          </div>
          <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3 space-y-1">
            <div class="text-[11px] text-[#6B7280] flex items-center gap-1">
              <Clock class="w-3.5 h-3.5 text-[#18181B]" />
              Waktu Mulai
            </div>
            <div class="font-medium">{{ job.workDateLabel }}, {{ job.workTimeLabel }}</div>
          </div>
        </div>

        <!-- Poin Perjanjian Kerja -->
        <div class="space-y-2">
          <h2 class="text-xs font-semibold text-[#111827]">
            Poin Perjanjian Kerja
          </h2>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="term in job.agreementTerms"
              :key="term"
              class="px-2.5 py-1 rounded-md bg-[#F5F4F0] border border-[#E4E4E7] text-xs font-normal text-[#111827]"
            >
              ✓ {{ term }}
            </span>
          </div>
        </div>

        <!-- Alamat Presisi (Terkunci vs Terbuka) -->
        <div
          class="rounded-lg border p-3.5 space-y-1.5"
          :class="
            isExactAddressUnlocked
              ? 'bg-[#F0F7F6] border-[#18181B]'
              : 'bg-[#F5F4F0] border-dashed border-[#E4E4E7]'
          "
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
              <Unlock v-if="isExactAddressUnlocked" class="w-4 h-4 text-[#18181B]" />
              <Lock v-else class="w-4 h-4 text-[#6B7280]" />
              Lokasi Kerja ({{ job.publicAreaLabel }})
            </span>
          </div>
          <p v-if="isExactAddressUnlocked" class="text-xs font-normal text-[#111827] leading-relaxed">
            {{ job.exactAddress }} • WhatsApp: {{ job.employerPhone }}
          </p>
          <p v-else class="text-xs font-normal text-[#6B7280] leading-relaxed">
            Alamat presisi & nomor WhatsApp pemberi kerja disembunyikan untuk privasi dan baru terbuka setelah status kesepakatan diterima (accepted).
          </p>
        </div>

        <!-- Aksi Pekerja (jika bukan pemilik) -->
        <div v-if="!isOwner" class="space-y-3 pt-1">
          <div
            v-if="job.status === 'taken_down'"
            class="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            Lowongan ini telah diturunkan oleh Admin KerjaIn karena melanggar ketentuan.
          </div>

          <div v-if="!userDeal && job.status !== 'taken_down'">
            <label for="job-worker-note" class="block text-sm font-medium text-[#111827] mb-1.5">
              Catatan Singkat untuk Pemberi Kerja (Opsional)
            </label>
            <input
              id="job-worker-note"
              v-model="workerNote"
              type="text"
              placeholder="Contoh: Saya bawa kunci pas sendiri dan siap datang tepat waktu"
              class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
            >
          </div>

          <div v-if="job.status !== 'taken_down'" class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-[#111827] font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
              @click="handleChat"
            >
              <MessageCircle class="w-4 h-4 text-[#18181B]" />
              <span>Tanya (Chat)</span>
            </button>

            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
              :class="
                userDeal
                  ? 'bg-[#F0F7F6] border border-[#18181B] text-[#18181B]'
                  : 'bg-[#18181B] hover:bg-[#0B4741] text-white'
              "
              @click="applyToJob(job, workerNote)"
            >
              <BadgeCheck v-if="userDeal" class="w-4 h-4" />
              <Briefcase v-else class="w-4 h-4" />
              <span>{{ userDeal ? 'Lamaran Terkirim' : 'Ambil Pekerjaan' }}</span>
            </button>
          </div>

          <button
            v-if="job.employerId !== currentUser.id"
            type="button"
            class="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E4E4E7] bg-white hover:bg-red-50 hover:border-red-200 text-[#6B7280] hover:text-red-700 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
            @click="reportingJob = job"
          >
            <Flag class="w-3.5 h-3.5 shrink-0" />
            <span>Laporkan Lowongan Tidak Wajar</span>
          </button>

          <NuxtLink
            v-if="userDeal"
            to="/aktivitas"
            class="w-full min-h-[44px] rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] hover:border-[#18181B] text-[#18181B] font-medium text-xs flex items-center justify-center transition-colors"
          >
            Pantau Status & Kartu Kesepakatan di Aktivitas →
          </NuxtLink>
        </div>
      </section>

      <!-- Panel Daftar Pelamar untuk Pemberi Kerja -->
      <section v-if="isOwner" class="lg:col-span-5 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold text-[#111827] flex items-center gap-1.5">
            <Users class="w-4 h-4 text-[#18181B]" />
            Daftar Pelamar Masuk ({{ jobApplicants.length }})
          </h2>
          <span class="text-xs font-normal text-[#6B7280]">
            Butuh {{ job.workersNeeded }} orang
          </span>
        </div>

        <div v-if="jobApplicants.length > 0" class="space-y-3">
          <article
            v-for="applicant in jobApplicants"
            :key="applicant.id"
            class="rounded-xl bg-white border border-[#E4E4E7] p-4 space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="text-sm font-semibold text-[#111827]">
                  {{ applicant.workerName }}
                </h3>
                <div class="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#6B7280]">
                  <span class="inline-flex items-center gap-1 text-[#111827] font-medium">
                    <Star class="w-3.5 h-3.5 fill-[#18181B] text-[#18181B]" />
                    {{ applicant.workerAvgRating }}
                  </span>
                  <span>•</span>
                  <span>{{ applicant.workerCompletedJobs }} kerja selesai</span>
                  <span>•</span>
                  <span>{{ applicant.distanceKm.toFixed(1).replace('.', ',') }} km</span>
                </div>
              </div>

              <span
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium shrink-0 border"
                :class="
                  applicant.workerKtpStatus === 'verified'
                    ? 'bg-[#F0F7F6] border-[#18181B] text-[#18181B]'
                    : 'bg-[#F5F4F0] border-[#E4E4E7] text-[#6B7280]'
                "
              >
                <ShieldCheck v-if="applicant.workerKtpStatus === 'verified'" class="w-3.5 h-3.5" />
                {{
                  applicant.workerKtpStatus === 'verified'
                    ? 'KTP Terverifikasi'
                    : applicant.workerKtpStatus === 'pending'
                      ? 'KTP Diproses'
                      : 'Belum KTP'
                }}
              </span>
            </div>

            <p class="text-xs font-normal text-[#111827] bg-[#F5F4F0] rounded-lg p-3 border border-[#E4E4E7]">
              "{{ applicant.workerNote }}"
            </p>

            <div v-if="applicant.status === 'pending'" class="pt-1">
              <button
                type="button"
                class="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                @click="acceptApplicantDeal(applicant.id)"
              >
                <CheckCircle2 class="w-4 h-4" />
                <span>Terima & Kunci Kesepakatan</span>
              </button>
            </div>

            <div
              v-else
              class="rounded-lg bg-[#F0F7F6] border border-[#18181B] px-3.5 py-1.5 flex items-center justify-between gap-2"
            >
              <span class="text-xs font-medium text-[#18181B]">
                Kesepakatan Terkunci ({{ applicant.refNumber }})
              </span>
              <NuxtLink
                to="/aktivitas"
                class="inline-flex items-center min-h-[44px] px-2 text-xs font-semibold text-[#18181B] underline"
              >
                Lihat Kartu
              </NuxtLink>
            </div>
          </article>
        </div>

        <div
          v-else
          class="rounded-xl bg-white border border-[#E4E4E7] p-5 text-center text-xs font-normal text-[#6B7280]"
        >
          Belum ada pekerja yang melamar lowongan ini. Pekerja di sekitar {{ job.publicAreaLabel }} sedang menerima notifikasi.
        </div>
      </section>
    </div>

    <!-- Jika ID Tidak Valid / Lowongan Tidak Ditemukan / Kedaluwarsa -->
    <div
      v-else
      class="rounded-xl bg-white border border-[#E4E4E7] p-8 text-center space-y-3"
    >
      <MapPin class="w-8 h-8 text-[#6B7280] mx-auto" />
      <h1 class="text-base font-semibold text-[#111827]">
        Lowongan Tidak Ditemukan atau Sudah Kedaluwarsa
      </h1>
      <p class="text-xs font-normal text-[#6B7280] leading-relaxed">
        Tautan lowongan tidak valid, sudah ditutup, atau waktu kerjanya telah berakhir.
      </p>
      <NuxtLink
        to="/beranda"
        class="inline-flex min-h-[44px] px-4 py-2 rounded-lg bg-[#18181B] text-white text-xs font-medium items-center"
      >
        Lihat Lowongan Aktif Lainnya
      </NuxtLink>
    </div>

    <ReportJobModal
      :job="reportingJob"
      @close="reportingJob = null"
    />
  </div>
</template>
