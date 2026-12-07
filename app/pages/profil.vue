<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Award,
  Camera,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Printer,
  Receipt,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Upload,
  X,
} from 'lucide-vue-next'
import { formatRupiah } from '~/composables/useKerjaInState'

definePageMeta({
  middleware: 'auth',
})

const router = useRouter()

const {
  currentUser,
  workerPrefs,
  jobs,
  deals,
  activeSkillsSummary,
  monthlyIncomeSummary,
  openSplash,
  showFeedback,
  submitKtpVerification,
  logoutUser,
} = useKerjaInState()

type ProfilTab = 'riwayat' | 'pengaturan'

const activeTab = ref<ProfilTab>('riwayat')
const isSlipModalOpen = ref(false)
const nikLast4 = ref('8810')
const selectedFileName = ref('')

const workerCode = computed(() => currentUser.value.workerCode || 'KJ-ID-2026-084')
const checkInRate = computed(() => currentUser.value.checkInRate ?? 98)

const activeDaysSummary = computed(() => {
  if (workerPrefs.value.everyDay || workerPrefs.value.availableDays.length === 7) {
    return 'Setiap Hari'
  }
  return `${workerPrefs.value.availableDays.length} hari/minggu`
})

const maxAppreciationCount = computed(() => {
  const counts = currentUser.value.appreciationTags.map(t => t.count)
  return Math.max(1, ...counts)
})

const completedHistory = computed(() =>
  deals.value
    .filter(d => d.workerId === currentUser.value.id && d.status === 'completed')
    .map((deal) => {
      const job = jobs.value.find(j => j.id === deal.jobId)
      return {
        deal,
        job,
      }
    }),
)

const workGalleryItems = computed(() =>
  completedHistory.value.filter(item => Boolean(item.deal.milestoneAfterUrl)),
)

function triggerPrint() {
  if (import.meta.client) {
    window.print()
  }
}

function handleFileMock(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    selectedFileName.value = file.name
  }
}

function handleSubmitKtp() {
  submitKtpVerification(nikLast4.value)
}

async function handleSharePassport() {
  if (import.meta.client) {
    const shareUrl = `${window.location.origin}/paspor/${workerCode.value}`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
      }
    } catch {
      // Abaikan jika akses clipboard browser dibatasi
    }
  }
  showFeedback('Tautan Paspor Kerja disalin', 'success')
}

function handleLogout() {
  logoutUser()
  router.push('/login')
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 print:hidden">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- KOLOM KIRI (lg:col-span-4): Kartu Paspor Kerja Digital -->
      <aside class="lg:col-span-4 lg:sticky lg:top-24">
        <section
          aria-labelledby="paspor-kerja-title"
          class="rounded-xl bg-white border border-[#E4E4E7] overflow-hidden"
        >
          <!-- Header Solid Deep Teal Paspor Kerja -->
          <div class="bg-[#18181B] text-white p-5 space-y-3.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-medium tracking-wider uppercase text-white/80">
                PASPOR KERJA DIGITAL
              </span>
              <span class="text-xs font-medium text-white/90 tabular-nums">
                {{ workerCode }}
              </span>
            </div>

            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-12 h-12 rounded-xl border border-white/30 bg-white/15 text-white font-semibold text-lg flex items-center justify-center shrink-0">
                {{ currentUser.name.charAt(0) }}
              </div>
              <div class="min-w-0">
                <h1
                  id="paspor-kerja-title"
                  class="text-base font-semibold text-white truncate"
                >
                  {{ currentUser.name }}
                </h1>
                <p class="text-xs font-normal text-white/85 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin class="w-3.5 h-3.5 shrink-0 text-white/80" />
                  <span class="truncate">{{ currentUser.areaLabel }}</span>
                </p>
              </div>
            </div>
          </div>

          <div class="p-5 space-y-4">
            <!-- Status KTP -->
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs text-[#6B7280]">Status Identitas</span>
              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border"
                :class="
                  currentUser.ktpStatus === 'verified'
                    ? 'bg-[#F0F7F6] border-[#18181B] text-[#18181B]'
                    : 'bg-[#F5F4F0] border-[#E4E4E7] text-[#6B7280]'
                "
              >
                <ShieldCheck
                  v-if="currentUser.ktpStatus === 'verified'"
                  class="w-3.5 h-3.5 shrink-0"
                />
                <span>
                  {{
                    currentUser.ktpStatus === 'verified'
                      ? 'KTP Terverifikasi'
                      : currentUser.ktpStatus === 'pending'
                        ? 'KTP Menunggu Verifikasi'
                        : 'KTP Belum Diverifikasi'
                  }}
                </span>
              </span>
            </div>

            <!-- 3 Metrik Kepercayaan Utama -->
            <div class="grid grid-cols-3 gap-2">
              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-2.5 text-center">
                <div class="text-base font-semibold text-[#18181B] tabular-nums">
                  {{ currentUser.totalCompletedJobs }}
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5 leading-tight">
                  Proyek Selesai
                </div>
              </div>

              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-2.5 text-center">
                <div class="text-base font-semibold text-[#111827] tabular-nums">
                  {{ checkInRate }}%
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5 leading-tight">
                  Check-In
                </div>
              </div>

              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-2.5 text-center">
                <div class="text-base font-semibold text-[#111827] inline-flex items-center justify-center gap-1 tabular-nums">
                  <Star class="w-3.5 h-3.5 fill-[#18181B] text-[#18181B] shrink-0" />
                  <span>{{ currentUser.avgRating }}</span>
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5 leading-tight">
                  Rating
                </div>
              </div>
            </div>

            <!-- Ringkasan Keahlian & Jadwal Aktif -->
            <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3 space-y-1.5 text-xs">
              <div class="font-medium text-[#111827] truncate">
                Keahlian: <span class="font-normal text-[#6B7280]">{{ activeSkillsSummary }}</span>
              </div>
              <div class="flex items-center gap-1.5 text-[#6B7280]">
                <Clock class="w-3.5 h-3.5 text-[#18181B] shrink-0" />
                <span>{{ activeDaysSummary }} • Radius {{ workerPrefs.workRadiusKm }} km</span>
              </div>
            </div>

            <!-- Apresiasi Warga Terverifikasi (Bar Visual Tipis) -->
            <div class="space-y-2.5">
              <div class="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                <Award class="w-4 h-4 text-[#18181B] shrink-0" />
                <span>Apresiasi Warga Terverifikasi</span>
              </div>
              <div class="space-y-2.5">
                <div
                  v-for="tag in currentUser.appreciationTags"
                  :key="tag.label"
                  class="space-y-1"
                >
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="font-medium text-[#111827]">{{ tag.label }}</span>
                    <span class="font-semibold text-[#18181B] tabular-nums">{{ tag.count }}x</span>
                  </div>
                  <div class="h-1.5 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
                    <div
                      class="h-full rounded-full bg-[#18181B] transition-all duration-300"
                      :style="{ width: `${Math.max(12, Math.round((tag.count / maxAppreciationCount) * 100))}%` }"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Tombol Bagikan Paspor Kerja & Pratinjau Publik -->
            <div class="space-y-1.5">
              <button
                type="button"
                class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                @click="handleSharePassport"
              >
                <Share2 class="w-4 h-4 shrink-0" />
                <span>Bagikan Paspor Kerja</span>
              </button>

              <NuxtLink
                :to="`/paspor/${workerCode}`"
                class="w-full min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium text-[#18181B] hover:bg-[#F0F7F6] flex items-center justify-center transition-colors"
              >
                Pratinjau Paspor Publik
              </NuxtLink>
            </div>
          </div>
        </section>
      </aside>

      <!-- KOLOM KANAN (lg:col-span-8): Tab Terstruktur -->
      <div class="lg:col-span-8 space-y-4">
        <!-- Tab Switcher (2 Tab Bersih) -->
        <div
          role="tablist"
          aria-label="Menu Paspor Kerja dan Pengaturan"
          class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F5F4F0] border border-[#E4E4E7]"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'riwayat'"
            class="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm transition-colors"
            :class="
              activeTab === 'riwayat'
                ? 'bg-white border border-[#E4E4E7] text-[#111827] font-semibold'
                : 'text-[#6B7280] hover:text-[#111827] font-medium'
            "
            @click="activeTab = 'riwayat'"
          >
            Riwayat & Ulasan
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'pengaturan'"
            class="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm transition-colors"
            :class="
              activeTab === 'pengaturan'
                ? 'bg-white border border-[#E4E4E7] text-[#111827] font-semibold'
                : 'text-[#6B7280] hover:text-[#111827] font-medium'
            "
            @click="activeTab = 'pengaturan'"
          >
            Pengaturan Akun & KTP
          </button>
        </div>

        <!-- TAB 1: RIWAYAT & ULASAN -->
        <section
          v-if="activeTab === 'riwayat'"
          role="tabpanel"
          aria-label="Riwayat dan Ulasan Pekerjaan"
          class="space-y-4"
        >
          <!-- Rekap Penghasilan & Kuitansi (Slip Gaji Informal) -->
          <div class="rounded-xl bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="text-xs font-semibold text-[#18181B] inline-flex items-center gap-1.5">
                  <Receipt class="w-4 h-4 shrink-0" />
                  <span>Rekap Penghasilan & Kuitansi (Slip Gaji Informal)</span>
                </div>
                <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Periode {{ monthlyIncomeSummary.monthLabel }} • Berdasarkan kuitansi tunai terverifikasi dua arah.
                </p>
              </div>

              <button
                type="button"
                class="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-xs font-medium text-[#111827] inline-flex items-center gap-1.5 shrink-0 transition-colors"
                @click="isSlipModalOpen = true"
              >
                <Printer class="w-4 h-4 text-[#18181B]" />
                <span>Cetak / Simpan Rekap</span>
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5">
                <div class="text-[11px] font-normal text-[#6B7280]">
                  Total Penghasilan Terverifikasi (Bulan Ini)
                </div>
                <div class="text-lg font-semibold text-[#18181B] mt-0.5 tabular-nums">
                  {{ formatRupiah(monthlyIncomeSummary.totalVerifiedAmount) }}
                </div>
              </div>

              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5">
                <div class="text-[11px] font-normal text-[#6B7280]">
                  Transaksi Tunai Terverifikasi
                </div>
                <div class="text-lg font-semibold text-[#111827] mt-0.5 tabular-nums">
                  {{ monthlyIncomeSummary.verifiedDealsCount }} Kuitansi Sah
                </div>
              </div>
            </div>
          </div>

          <!-- Galeri Hasil Kerja (jika ada foto milestone Sesudah) -->
          <div
            v-if="workGalleryItems.length > 0"
            class="rounded-xl bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-3"
          >
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-semibold text-[#111827] inline-flex items-center gap-1.5">
                <Camera class="w-4 h-4 text-[#18181B]" />
                <span>Galeri Hasil Kerja</span>
              </h2>
              <span class="text-xs text-[#6B7280] tabular-nums">
                {{ workGalleryItems.length }} foto
              </span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div
                v-for="item in workGalleryItems"
                :key="item.deal.id"
                class="rounded-lg border border-[#E4E4E7] bg-[#F5F4F0] overflow-hidden"
              >
                <img
                  :src="item.deal.milestoneAfterUrl"
                  :alt="item.job?.title || 'Hasil Kerja'"
                  class="w-full h-28 object-cover"
                >
                <div class="p-2.5">
                  <div class="text-xs font-medium text-[#111827] truncate">
                    {{ item.job?.title || 'Pekerjaan Harian' }}
                  </div>
                  <div class="text-[11px] text-[#6B7280] truncate">
                    {{ item.deal.completedAt || item.job?.workDateLabel }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-semibold text-[#111827]">
              Riwayat Pekerjaan & Ulasan Warga
            </h2>
            <span class="text-xs font-normal text-[#6B7280] tabular-nums">
              {{ completedHistory.length }} riwayat tercatat
            </span>
          </div>

          <div v-if="completedHistory.length > 0" class="space-y-3.5">
            <article
              v-for="item in completedHistory"
              :key="item.deal.id"
              class="rounded-xl bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-3.5 transition-all duration-200 hover:border-[#18181B]/35 hover:shadow-[0_2px_12px_rgba(15,92,84,0.06)]"
            >
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-[11px] font-medium text-[#6B7280]">
                    {{ item.deal.refNumber }} • {{ item.deal.completedAt || item.job?.workDateLabel }}
                  </div>
                  <h3 class="text-sm sm:text-base font-semibold text-[#111827] mt-0.5">
                    {{ item.job?.title || 'Pekerjaan Harian' }}
                  </h3>
                  <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal text-[#6B7280] mt-1">
                    <span>{{ item.job?.employerName || 'Pemberi Kerja' }}</span>
                    <span
                      v-if="item.job?.employerKtpVerified"
                      class="inline-flex items-center gap-1 text-[#18181B] font-medium"
                    >
                      <ShieldCheck class="w-3.5 h-3.5" />
                      <span>KTP Terverifikasi</span>
                    </span>
                    <span v-if="item.job?.publicAreaLabel">
                      • {{ item.job.publicAreaLabel }}
                    </span>
                  </div>
                </div>

                <div class="text-right shrink-0">
                  <div class="text-sm font-semibold text-[#18181B] tabular-nums">
                    {{ formatRupiah(item.deal.agreedWage) }}
                  </div>
                  <div class="text-[11px] font-medium text-[#6B7280]">
                    Selesai • Lunas
                  </div>
                </div>
              </div>

              <!-- Ulasan Pemberi Kerja -->
              <div
                v-if="item.deal.review"
                class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5 space-y-2"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] tabular-nums">
                    <Star class="w-3.5 h-3.5 fill-[#18181B] text-[#18181B]" />
                    <span>{{ item.deal.review.rating }}.0 / 5.0</span>
                  </div>
                  <span class="text-[11px] font-normal text-[#6B7280]">
                    {{ item.deal.review.submittedAt }}
                  </span>
                </div>

                <p class="text-xs font-normal text-[#111827] leading-relaxed">
                  "{{ item.deal.review.comment }}"
                </p>

                <div
                  v-if="item.deal.review.tags.length > 0"
                  class="flex flex-wrap gap-1.5 pt-0.5"
                >
                  <span
                    v-for="tag in item.deal.review.tags"
                    :key="tag"
                    class="px-2 py-0.5 rounded-md bg-white border border-[#E4E4E7] text-[11px] font-medium text-[#18181B]"
                  >
                    {{ tag }}
                  </span>
                </div>
              </div>
            </article>
          </div>

          <div
            v-else
            class="rounded-xl bg-white border border-[#E4E4E7] p-8 text-center space-y-2"
          >
            <p class="text-sm font-medium text-[#111827]">
              Belum ada pekerjaan selesai yang tercatat.
            </p>
            <p class="text-xs text-[#6B7280] leading-relaxed">
              Setelah menyelesaikan pekerjaan melalui alur Check-In dan selesai, ulasan warga akan otomatis tersimpan di sini.
            </p>
          </div>
        </section>

        <!-- TAB 2: PENGATURAN AKUN & KTP -->
        <section
          v-else
          role="tabpanel"
          aria-label="Pengaturan Akun dan KTP"
          class="space-y-4"
        >
          <!-- Alamat Acuan & Preferensi Kerja -->
          <div class="rounded-xl bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
            <div>
              <h2 class="text-sm font-semibold text-[#111827] flex items-center gap-1.5">
                <MapPin class="w-4 h-4 text-[#18181B] shrink-0" />
                <span>Alamat Acuan & Preferensi Kerja</span>
              </h2>
              <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Informasi wilayah digunakan untuk menghitung jarak lowongan dan hanya dibagikan setelah kesepakatan terkunci.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5 space-y-1 text-xs">
                <div class="text-[#6B7280]">Area & Alamat Lengkap</div>
                <div class="font-semibold text-[#18181B]">{{ currentUser.areaLabel }}</div>
                <div class="text-[#111827] leading-relaxed">{{ currentUser.exactAddress }}</div>
              </div>

              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5 space-y-1 text-xs text-[#111827]">
                <div class="text-[#6B7280]">Kontak & Preferensi</div>
                <div>Email: <span class="font-medium">{{ currentUser.email }}</span></div>
                <div>WhatsApp: <span class="font-medium tabular-nums">{{ currentUser.phone }}</span></div>
                <div>Radius: <span class="font-medium tabular-nums">{{ workerPrefs.workRadiusKm }} km</span> • {{ activeDaysSummary }}</div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                class="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#18181B] bg-[#F0F7F6] text-[#18181B] text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors"
                @click="openSplash"
              >
                <SlidersHorizontal class="w-4 h-4" />
                <span>Preferensi Kerja</span>
              </button>

              <NuxtLink
                to="/onboarding-profil"
                class="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-[#111827] text-xs sm:text-sm font-medium flex items-center justify-center transition-colors"
              >
                Ubah Alamat
              </NuxtLink>
            </div>
          </div>

          <!-- Form Verifikasi KTP (Bersih Tanpa Simulasi Admin) -->
          <div class="rounded-xl bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
            <div>
              <h2 class="text-sm font-semibold text-[#111827]">
                Verifikasi KTP
              </h2>
              <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Akun terverifikasi KTP lebih cepat dipilih pemberi kerja maupun pekerja sekitar.
              </p>
            </div>

            <div
              v-if="currentUser.ktpStatus === 'verified'"
              class="rounded-lg bg-[#F0F7F6] border border-[#18181B] p-3.5 flex items-center gap-2.5 text-xs font-medium text-[#18181B]"
            >
              <CheckCircle2 class="w-5 h-5 shrink-0" />
              <span>KTP Anda sudah terverifikasi ({{ currentUser.ktpNumberMasked || '3402••••••••8810' }}).</span>
            </div>

            <div v-else class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="profil-nik" class="block text-sm font-medium text-[#111827] mb-1.5">
                    4 Digit Terakhir NIK KTP
                  </label>
                  <input
                    id="profil-nik"
                    v-model="nikLast4"
                    type="text"
                    inputmode="numeric"
                    maxlength="4"
                    placeholder="8810"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition tabular-nums"
                  >
                  <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                    Digunakan sebagai kode verifikasi identitas warga.
                  </p>
                </div>

                <div>
                  <span class="block text-sm font-medium text-[#111827] mb-1.5">
                    Unggah Foto KTP
                  </span>
                  <label class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-dashed border-[#E4E4E7] bg-[#F5F4F0] hover:bg-gray-100 text-xs font-medium text-[#111827] flex items-center justify-center gap-2 cursor-pointer transition-colors">
                    <Upload class="w-4 h-4 text-[#6B7280] shrink-0" />
                    <span class="truncate">{{ selectedFileName || 'Pilih Foto KTP' }}</span>
                    <input type="file" accept="image/*" class="hidden" @change="handleFileMock">
                  </label>
                  <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                    Foto KTP tersimpan aman dan tidak ditampilkan ke publik.
                  </p>
                </div>
              </div>

              <button
                type="button"
                class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white text-sm font-medium transition-colors"
                @click="handleSubmitKtp"
              >
                {{ currentUser.ktpStatus === 'pending' ? 'Kirim Ulang Dokumen KTP' : 'Ajukan Verifikasi KTP' }}
              </button>
            </div>
          </div>

          <!-- Tombol Keluar -->
          <button
            type="button"
            class="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-[#111827] font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            @click="handleLogout"
          >
            <LogOut class="w-4 h-4 text-[#6B7280]" />
            <span>Keluar</span>
          </button>
        </section>
      </div>
    </div>

    <!-- MODAL RINGKASAN SLIP GAJI INFORMAL -->
    <Teleport to="body">
      <div
        v-if="isSlipModalOpen"
        class="fixed inset-0 z-50 bg-[#111827]/40 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="slip-modal-title"
        @click.self="isSlipModalOpen = false"
      >
        <div class="w-full max-h-[92dvh] md:max-w-2xl md:rounded-2xl md:max-h-[88vh] bg-white rounded-t-2xl border border-[#E4E4E7] flex flex-col overflow-hidden print:max-h-none print:border-0 print:rounded-none">
          <div class="px-4 sm:px-6 py-3.5 border-b border-[#E4E4E7] bg-white shrink-0 print:hidden">
            <div class="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-2 md:hidden" />
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 id="slip-modal-title" class="text-base font-semibold text-[#111827]">
                  Slip Gaji Informal • KerjaIn
                </h2>
                <p class="text-xs text-[#6B7280] mt-0.5">
                  {{ currentUser.name }} ({{ workerCode }}) • {{ monthlyIncomeSummary.monthLabel }}
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center hover:bg-[#F5F4F0]"
                aria-label="Tutup ringkasan rekap"
                @click="isSlipModalOpen = false"
              >
                <X class="w-5 h-5 text-[#6B7280]" />
              </button>
            </div>
          </div>

          <div
            id="printable-slip"
            class="px-4 sm:px-6 py-4 overflow-y-auto space-y-4 bg-[#F5F4F0] flex-1 print:bg-white print:p-0 print:overflow-visible"
          >
            <div class="hidden print:block pb-3 border-b border-[#E4E4E7]">
              <div class="text-base font-semibold text-[#111827]">
                Slip Gaji Informal • KerjaIn
              </div>
              <div class="text-xs text-[#6B7280] mt-0.5">
                {{ currentUser.name }} ({{ workerCode }}) • {{ monthlyIncomeSummary.monthLabel }}
              </div>
            </div>
            <div class="bg-white rounded-xl border border-[#E4E4E7] p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E4E4E7]">
                <div>
                  <div class="text-xs text-[#6B7280]">Total Penghasilan Terverifikasi</div>
                  <div class="text-xl font-semibold text-[#18181B] tabular-nums">
                    {{ formatRupiah(monthlyIncomeSummary.totalVerifiedAmount) }}
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-xs text-[#6B7280]">Jumlah Kuitansi Sah</div>
                  <div class="text-sm font-semibold text-[#111827] tabular-nums">
                    {{ monthlyIncomeSummary.verifiedDealsCount }} Pekerjaan
                  </div>
                </div>
              </div>

              <div v-if="monthlyIncomeSummary.receipts.length > 0" class="space-y-2.5">
                <div
                  v-for="row in monthlyIncomeSummary.receipts"
                  :key="row.deal.id"
                  class="flex items-center justify-between gap-3 py-2 border-b border-dashed border-[#E4E4E7] last:border-0 text-xs"
                >
                  <div class="min-w-0">
                    <div class="font-medium text-[#111827] truncate">{{ row.jobTitle }}</div>
                    <div class="text-[#6B7280] truncate">
                      {{ row.employerName }} • {{ row.deal.refNumber }} • {{ row.dateLabel }}
                    </div>
                  </div>
                  <div class="font-semibold text-[#18181B] shrink-0 tabular-nums">
                    {{ formatRupiah(row.deal.agreedWage) }}
                  </div>
                </div>
              </div>
              <p v-else class="text-xs text-[#6B7280] text-center py-4">
                Belum ada kuitansi tunai terverifikasi dua arah pada bulan ini.
              </p>
            </div>
          </div>

          <div class="px-4 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-[#E4E4E7] bg-white flex flex-col sm:flex-row gap-2.5 sm:justify-end shrink-0 print:hidden">
            <button
              type="button"
              class="min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-sm font-medium text-[#111827]"
              @click="isSlipModalOpen = false"
            >
              Tutup
            </button>
            <button
              type="button"
              class="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white text-sm font-medium inline-flex items-center justify-center gap-2"
              @click="triggerPrint"
            >
              <Printer class="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
