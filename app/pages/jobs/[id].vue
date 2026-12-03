<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Star,
  Unlock,
  Users,
} from 'lucide-vue-next'
import { formatDistanceKm, formatRupiah } from '~/composables/useKerjaInState'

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
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
    <!-- Navigasi Kembali -->
    <div class="flex items-center justify-between gap-2">
      <NuxtLink
        to="/"
        class="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#E5E2DC] text-[#1C1B18] text-xs font-medium inline-flex items-center gap-1.5"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Kembali</span>
      </NuxtLink>

      <button
        v-if="job && job.employerId !== currentUser.id"
        type="button"
        class="min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors"
        :class="
          previewEmployerMode
            ? 'bg-[#FDF3EE] border-[#C85A32] text-[#C85A32]'
            : 'bg-white border-[#E5E2DC] text-[#5C5850]'
        "
        @click="previewEmployerMode = !previewEmployerMode"
      >
        {{ previewEmployerMode ? 'Mode Demo Pemberi Kerja: Aktif' : 'Simulasi Lihat Pemberi Kerja' }}
      </button>
    </div>

    <!-- Jika Lowongan Ditemukan -->
    <div v-if="job" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section
        class="rounded-2xl bg-white border border-[#E5E2DC] p-5 space-y-4"
        :class="isOwner ? 'lg:col-span-7' : 'lg:col-span-8 lg:col-start-3'"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-lg bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] text-xs font-medium">
            {{ job.category }}
          </span>
          <span class="text-xs font-medium text-[#5C5850]">
            Ref {{ job.refCode }} • {{ job.status === 'filled' ? 'Kuota Terpenuhi' : job.status === 'completed' ? 'Selesai' : 'Masih Dibuka' }}
          </span>
        </div>

        <div>
          <h1 class="text-lg font-semibold text-[#1C1B18] leading-snug">
            {{ job.title }}
          </h1>
          <p class="text-xs font-normal text-[#5C5850] mt-1.5 leading-relaxed">
            {{ job.description }}
          </p>
        </div>

        <!-- Ringkasan Upah & Jadwal -->
        <div class="rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] p-3.5 space-y-1">
          <div class="text-[11px] font-normal text-[#5C5850]">
            Upah Bersih per Pekerja
          </div>
          <div class="text-lg font-semibold text-[#C85A32]">
            {{ formatRupiah(job.wagePerPerson) }}
            <span class="text-xs font-medium text-[#1C1B18]">
              • Estimasi {{ job.durationHours }} Jam
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs text-[#1C1B18]">
          <div class="rounded-xl bg-[#F6F5F1] border border-[#E5E2DC] p-3 space-y-1">
            <div class="text-[11px] text-[#5C5850] flex items-center gap-1">
              <Navigation class="w-3.5 h-3.5 text-[#0F5C54]" />
              Jarak
            </div>
            <div class="font-medium">{{ formatDistanceKm(job.distanceKm) }}</div>
          </div>
          <div class="rounded-xl bg-[#F6F5F1] border border-[#E5E2DC] p-3 space-y-1">
            <div class="text-[11px] text-[#5C5850] flex items-center gap-1">
              <Clock class="w-3.5 h-3.5 text-[#0F5C54]" />
              Waktu Mulai
            </div>
            <div class="font-medium">{{ job.workDateLabel }}, {{ job.workTimeLabel }}</div>
          </div>
        </div>

        <!-- Poin Perjanjian Kerja -->
        <div class="space-y-2">
          <h2 class="text-xs font-semibold text-[#1C1B18]">
            Poin Perjanjian Kerja
          </h2>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="term in job.agreementTerms"
              :key="term"
              class="px-2.5 py-1 rounded-lg bg-[#EDF5F4] border border-[#AED4CE] text-xs font-normal text-[#0F5C54]"
            >
              ✓ {{ term }}
            </span>
          </div>
        </div>

        <!-- Alamat Presisi (Terkunci vs Terbuka) -->
        <div
          class="rounded-xl border p-3.5 space-y-1.5"
          :class="
            isExactAddressUnlocked
              ? 'bg-[#EDF5F4] border-[#AED4CE]'
              : 'bg-[#F6F5F1] border-dashed border-[#D6D1C7]'
          "
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-[#1C1B18] flex items-center gap-1.5">
              <Unlock v-if="isExactAddressUnlocked" class="w-4 h-4 text-[#0F5C54]" />
              <Lock v-else class="w-4 h-4 text-[#5C5850]" />
              Lokasi Kerja ({{ job.publicAreaLabel }})
            </span>
          </div>
          <p v-if="isExactAddressUnlocked" class="text-xs font-normal text-[#1C1B18] leading-relaxed">
            {{ job.exactAddress }} • WhatsApp: {{ job.employerPhone }}
          </p>
          <p v-else class="text-xs font-normal text-[#5C5850] leading-relaxed">
            Alamat presisi & nomor WhatsApp pemberi kerja disembunyikan untuk privasi dan baru terbuka setelah status kesepakatan diterima (accepted).
          </p>
        </div>

        <!-- Aksi Pekerja (jika bukan pemilik) -->
        <div v-if="!isOwner" class="space-y-3 pt-1">
          <div v-if="!userDeal">
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Catatan Singkat untuk Pemberi Kerja (Opsional)
            </label>
            <input
              v-model="workerNote"
              type="text"
              placeholder="Contoh: Saya bawa kunci pas sendiri dan siap datang tepat waktu"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-xs font-normal text-[#1C1B18]"
            >
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              class="min-h-[46px] px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#F6F5F1] text-[#1C1B18] font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5"
              @click="handleChat"
            >
              <MessageCircle class="w-4 h-4 text-[#0F5C54]" />
              <span>Tanya (Chat)</span>
            </button>

            <button
              type="button"
              class="min-h-[46px] px-3 py-2.5 rounded-xl font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
              :class="
                userDeal
                  ? 'bg-[#EDF5F4] border border-[#0F5C54] text-[#0F5C54]'
                  : 'bg-[#0F5C54] hover:bg-[#0B4741] text-white'
              "
              @click="applyToJob(job, workerNote)"
            >
              <BadgeCheck v-if="userDeal" class="w-4 h-4" />
              <Briefcase v-else class="w-4 h-4" />
              <span>{{ userDeal ? 'Lamaran Terkirim' : 'Ambil Pekerjaan' }}</span>
            </button>
          </div>

          <NuxtLink
            v-if="userDeal"
            to="/aktivitas"
            class="w-full min-h-[44px] rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] text-[#C85A32] font-medium text-xs flex items-center justify-center"
          >
            Pantau Status & Kartu Kesepakatan di Aktivitas →
          </NuxtLink>
        </div>
      </section>

      <!-- Panel Daftar Pelamar untuk Pemberi Kerja -->
      <section v-if="isOwner" class="lg:col-span-5 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold text-[#1C1B18] flex items-center gap-1.5">
            <Users class="w-4 h-4 text-[#0F5C54]" />
            Daftar Pelamar Masuk ({{ jobApplicants.length }})
          </h2>
          <span class="text-xs font-normal text-[#5C5850]">
            Butuh {{ job.workersNeeded }} orang
          </span>
        </div>

        <div v-if="jobApplicants.length > 0" class="space-y-3">
          <article
            v-for="applicant in jobApplicants"
            :key="applicant.id"
            class="rounded-2xl bg-white border border-[#E5E2DC] p-4 space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="text-sm font-semibold text-[#1C1B18]">
                  {{ applicant.workerName }}
                </h3>
                <div class="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#5C5850]">
                  <span class="inline-flex items-center gap-1 text-[#C85A32] font-medium">
                    <Star class="w-3.5 h-3.5 fill-[#C85A32] text-[#C85A32]" />
                    {{ applicant.workerAvgRating }}
                  </span>
                  <span>•</span>
                  <span>{{ applicant.workerCompletedJobs }} kerja selesai</span>
                  <span>•</span>
                  <span>{{ applicant.distanceKm.toFixed(1).replace('.', ',') }} km</span>
                </div>
              </div>

              <span
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 border"
                :class="
                  applicant.workerKtpStatus === 'verified'
                    ? 'bg-[#EDF5F4] border-[#AED4CE] text-[#0F5C54]'
                    : 'bg-[#F6F5F1] border-[#E5E2DC] text-[#5C5850]'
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

            <p class="text-xs font-normal text-[#1C1B18] bg-[#F6F5F1] rounded-xl p-3 border border-[#E5E2DC]">
              "{{ applicant.workerNote }}"
            </p>

            <div v-if="applicant.status === 'pending'" class="pt-1">
              <button
                type="button"
                class="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                @click="acceptApplicantDeal(applicant.id)"
              >
                <CheckCircle2 class="w-4 h-4" />
                <span>Terima & Kunci Kesepakatan</span>
              </button>
            </div>

            <div
              v-else
              class="rounded-xl bg-[#EDF5F4] border border-[#AED4CE] px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <span class="text-xs font-medium text-[#0F5C54]">
                Kesepakatan Terkunci ({{ applicant.refNumber }})
              </span>
              <NuxtLink
                to="/aktivitas"
                class="text-xs font-semibold text-[#0F5C54] underline"
              >
                Lihat Kartu
              </NuxtLink>
            </div>
          </article>
        </div>

        <div
          v-else
          class="rounded-2xl bg-white border border-[#E5E2DC] p-5 text-center text-xs font-normal text-[#5C5850]"
        >
          Belum ada pekerja yang melamar lowongan ini. Pekerja di sekitar {{ job.publicAreaLabel }} sedang menerima notifikasi.
        </div>
      </section>
    </div>

    <!-- Jika ID Tidak Valid / Lowongan Tidak Ditemukan / Kedaluwarsa -->
    <div
      v-else
      class="rounded-2xl bg-white border border-[#E5E2DC] p-6 text-center space-y-3"
    >
      <MapPin class="w-8 h-8 text-[#C85A32] mx-auto" />
      <h1 class="text-base font-semibold text-[#1C1B18]">
        Lowongan Tidak Ditemukan atau Sudah Kedaluwarsa
      </h1>
      <p class="text-xs font-normal text-[#5C5850] leading-relaxed">
        Tautan lowongan tidak valid, sudah ditutup, atau waktu kerjanya telah berakhir.
      </p>
      <NuxtLink
        to="/"
        class="inline-flex min-h-[44px] px-4 py-2 rounded-xl bg-[#0F5C54] text-white text-xs font-medium items-center"
      >
        Lihat Lowongan Aktif Lainnya
      </NuxtLink>
    </div>
  </div>
</template>
