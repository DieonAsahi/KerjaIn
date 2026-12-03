<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  LogOut,
  MapPin,
  RotateCcw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Upload,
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
  isDemoMode,
  openSplash,
  showFeedback,
  submitKtpVerification,
  adminApproveKtp,
  toggleDemoAdminRole,
  resetDemoData,
  logoutUser,
} = useKerjaInState()

type ProfilTab = 'riwayat' | 'pengaturan'

const activeTab = ref<ProfilTab>('riwayat')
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
    const shareUrl = window.location.href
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
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- KOLOM KIRI (lg:col-span-4): Kartu Paspor Kerja Digital Padat -->
      <aside class="lg:col-span-4 lg:sticky lg:top-24">
        <section
          aria-labelledby="paspor-kerja-title"
          class="rounded-xl bg-white border border-[#E5E7EB] overflow-hidden"
        >
          <!-- Aksen Atas Tipis Paspor -->
          <div class="h-1.5 w-full bg-[#0F5C54]" />

          <div class="p-5 space-y-4">
            <!-- Header Identitas Paspor -->
            <div class="space-y-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-12 h-12 rounded-xl bg-[#0F5C54] text-white font-semibold text-lg flex items-center justify-center shrink-0">
                  {{ currentUser.name.charAt(0) }}
                </div>
                <div class="min-w-0">
                  <div class="text-[11px] font-medium uppercase tracking-wide text-[#0F5C54]">
                    Paspor Kerja Digital
                  </div>
                  <h1
                    id="paspor-kerja-title"
                    class="text-base font-semibold text-[#111827] truncate"
                  >
                    {{ currentUser.name }}
                  </h1>
                  <p class="text-xs font-normal text-[#6B7280] flex items-center gap-1 mt-0.5 truncate">
                    <MapPin class="w-3.5 h-3.5 shrink-0 text-[#6B7280]" />
                    <span class="truncate">{{ currentUser.areaLabel }}</span>
                  </p>
                </div>
              </div>

              <!-- Status KTP & ID Pekerja -->
              <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E7EB]">
                <span
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border"
                  :class="
                    currentUser.ktpStatus === 'verified'
                      ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
                      : 'bg-[#F8F8F6] border-[#E5E7EB] text-[#6B7280]'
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

                <span class="text-xs font-medium text-[#6B7280] tracking-tight">
                  ID: <span class="text-[#111827]">{{ workerCode }}</span>
                </span>
              </div>
            </div>

            <!-- 3 Metrik Kepercayaan Utama -->
            <div class="grid grid-cols-3 gap-2">
              <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-2.5 text-center">
                <div class="text-base font-semibold text-[#0F5C54]">
                  {{ currentUser.totalCompletedJobs }}
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5 leading-tight">
                  Proyek Selesai
                </div>
              </div>

              <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-2.5 text-center">
                <div class="text-base font-semibold text-[#111827]">
                  {{ checkInRate }}%
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5 leading-tight">
                  Check-In
                </div>
              </div>

              <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-2.5 text-center">
                <div class="text-base font-semibold text-[#111827] inline-flex items-center justify-center gap-1">
                  <Star class="w-3.5 h-3.5 fill-[#0F5C54] text-[#0F5C54] shrink-0" />
                  <span>{{ currentUser.avgRating }}</span>
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5 leading-tight">
                  Rating
                </div>
              </div>
            </div>

            <!-- Ringkasan Keahlian & Jadwal Aktif -->
            <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3 space-y-1.5 text-xs">
              <div class="font-medium text-[#111827] truncate">
                Keahlian: <span class="font-normal text-[#6B7280]">{{ activeSkillsSummary }}</span>
              </div>
              <div class="flex items-center gap-1.5 text-[#6B7280]">
                <Clock class="w-3.5 h-3.5 text-[#0F5C54] shrink-0" />
                <span>{{ activeDaysSummary }} • Radius {{ workerPrefs.workRadiusKm }} km</span>
              </div>
            </div>

            <!-- Apresiasi Warga Terverifikasi -->
            <div class="space-y-2">
              <div class="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                <Award class="w-4 h-4 text-[#0F5C54] shrink-0" />
                <span>Apresiasi Warga Terverifikasi</span>
              </div>
              <div class="space-y-1.5">
                <div
                  v-for="tag in currentUser.appreciationTags"
                  :key="tag.label"
                  class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] text-xs"
                >
                  <span class="font-medium text-[#111827]">{{ tag.label }}</span>
                  <span class="font-semibold text-[#0F5C54]">{{ tag.count }}x</span>
                </div>
              </div>
            </div>

            <!-- Tombol Bagikan Paspor Kerja -->
            <button
              type="button"
              class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              @click="handleSharePassport"
            >
              <Share2 class="w-4 h-4 shrink-0" />
              <span>Bagikan Paspor Kerja</span>
            </button>
          </div>
        </section>
      </aside>

      <!-- KOLOM KANAN (lg:col-span-8): Tab Terstruktur -->
      <div class="lg:col-span-8 space-y-4">
        <!-- Tab Switcher (2 Tab Bersih) -->
        <div
          role="tablist"
          aria-label="Menu Paspor Kerja dan Pengaturan"
          class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F8F8F6] border border-[#E5E7EB]"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'riwayat'"
            class="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm transition-colors"
            :class="
              activeTab === 'riwayat'
                ? 'bg-white border border-[#E5E7EB] text-[#111827] font-semibold'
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
                ? 'bg-white border border-[#E5E7EB] text-[#111827] font-semibold'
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
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-semibold text-[#111827]">
              Riwayat Pekerjaan & Ulasan Warga
            </h2>
            <span class="text-xs font-normal text-[#6B7280]">
              {{ completedHistory.length }} riwayat tercatat
            </span>
          </div>

          <div v-if="completedHistory.length > 0" class="space-y-3.5">
            <article
              v-for="item in completedHistory"
              :key="item.deal.id"
              class="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 space-y-3.5"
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
                      class="inline-flex items-center gap-1 text-[#0F5C54] font-medium"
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
                  <div class="text-sm font-semibold text-[#0F5C54]">
                    {{ formatRupiah(item.deal.agreedWage) }}
                  </div>
                  <div class="text-[11px] font-medium text-[#6B7280]">
                    Selesai
                  </div>
                </div>
              </div>

              <!-- Ulasan Pemberi Kerja -->
              <div
                v-if="item.deal.review"
                class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3.5 space-y-2"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="inline-flex items-center gap-1 text-xs font-semibold text-[#111827]">
                    <Star class="w-3.5 h-3.5 fill-[#0F5C54] text-[#0F5C54]" />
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
                    class="px-2 py-0.5 rounded-md bg-white border border-[#E5E7EB] text-[11px] font-medium text-[#0F5C54]"
                  >
                    {{ tag }}
                  </span>
                </div>
              </div>
            </article>
          </div>

          <div
            v-else
            class="rounded-xl bg-white border border-[#E5E7EB] p-8 text-center space-y-2"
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
          <div class="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 space-y-4">
            <div>
              <h2 class="text-sm font-semibold text-[#111827] flex items-center gap-1.5">
                <MapPin class="w-4 h-4 text-[#0F5C54] shrink-0" />
                <span>Alamat Acuan & Preferensi Kerja</span>
              </h2>
              <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Informasi wilayah digunakan untuk menghitung jarak lowongan dan hanya dibagikan setelah kesepakatan terkunci.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3.5 space-y-1 text-xs">
                <div class="text-[#6B7280]">Area & Alamat Lengkap</div>
                <div class="font-semibold text-[#0F5C54]">{{ currentUser.areaLabel }}</div>
                <div class="text-[#111827] leading-relaxed">{{ currentUser.exactAddress }}</div>
              </div>

              <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3.5 space-y-1 text-xs text-[#111827]">
                <div class="text-[#6B7280]">Kontak & Preferensi</div>
                <div>Email: <span class="font-medium">{{ currentUser.email }}</span></div>
                <div>WhatsApp: <span class="font-medium">{{ currentUser.phone }}</span></div>
                <div>Radius: <span class="font-medium">{{ workerPrefs.workRadiusKm }} km</span> • {{ activeDaysSummary }}</div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                class="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#0F5C54] bg-[#F0F7F6] text-[#0F5C54] text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors"
                @click="openSplash"
              >
                <SlidersHorizontal class="w-4 h-4" />
                <span>Preferensi Kerja</span>
              </button>

              <NuxtLink
                to="/onboarding-profil"
                class="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] text-xs sm:text-sm font-medium flex items-center justify-center transition-colors"
              >
                Ubah Alamat
              </NuxtLink>
            </div>
          </div>

          <!-- Form Verifikasi KTP (Terstandarisasi) -->
          <div class="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 space-y-4">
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
              class="rounded-lg bg-[#F0F7F6] border border-[#0F5C54] p-3.5 flex items-center gap-2.5 text-xs font-medium text-[#0F5C54]"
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
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
                  >
                  <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                    Digunakan sebagai kode verifikasi identitas warga.
                  </p>
                </div>

                <div>
                  <span class="block text-sm font-medium text-[#111827] mb-1.5">
                    Unggah Foto KTP
                  </span>
                  <label class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-dashed border-[#E5E7EB] bg-[#F8F8F6] hover:bg-gray-100 text-xs font-medium text-[#111827] flex items-center justify-center gap-2 cursor-pointer transition-colors">
                    <Upload class="w-4 h-4 text-[#6B7280] shrink-0" />
                    <span class="truncate">{{ selectedFileName || 'Pilih Foto KTP' }}</span>
                    <input type="file" accept="image/*" class="hidden" @change="handleFileMock">
                  </label>
                  <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                    Foto KTP tersimpan aman dan tidak ditampilkan ke publik.
                  </p>
                </div>
              </div>

              <div class="grid gap-3" :class="isDemoMode ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'">
                <button
                  type="button"
                  class="min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-xs sm:text-sm font-medium transition-colors"
                  @click="handleSubmitKtp"
                >
                  {{ currentUser.ktpStatus === 'pending' ? 'Kirim Ulang KTP' : 'Ajukan Verifikasi' }}
                </button>
                <button
                  v-if="isDemoMode"
                  type="button"
                  class="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] text-xs sm:text-sm font-medium transition-colors"
                  @click="adminApproveKtp(currentUser.id)"
                >
                  Simulasikan Disetujui
                </button>
              </div>
            </div>
          </div>

          <!-- Kontrol Demo Admin & Reset Data -->
          <div
            v-if="isDemoMode"
            class="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 space-y-4"
          >
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-sm font-semibold text-[#111827]">
                  Hak Akses Admin (Simulasi)
                </div>
                <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Aktifkan untuk pengujian peran admin di Panel Moderasi.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                :aria-checked="currentUser.isAdmin"
                class="min-h-[44px] min-w-[82px] px-3 rounded-lg border text-xs font-medium shrink-0 transition-colors"
                :class="
                  currentUser.isAdmin
                    ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                    : 'bg-[#F8F8F6] border-[#E5E7EB] text-[#111827]'
                "
                @click="toggleDemoAdminRole"
              >
                {{ currentUser.isAdmin ? 'Aktif' : 'Nonaktif' }}
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <NuxtLink
                to="/admin"
                class="min-h-[44px] rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-gray-100 transition-colors"
              >
                <div>
                  <div class="text-xs font-semibold text-[#111827]">
                    Panel Moderasi Admin
                  </div>
                  <div class="text-[11px] font-normal text-[#6B7280]">
                    Tinjau laporan, KTP, & lowongan
                  </div>
                </div>
                <ChevronRight class="w-4 h-4 text-[#6B7280] shrink-0" />
              </NuxtLink>

              <button
                type="button"
                class="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
                @click="resetDemoData"
              >
                <RotateCcw class="w-4 h-4 text-[#6B7280]" />
                <span>Reset Data Demo</span>
              </button>
            </div>
          </div>

          <!-- Tombol Keluar -->
          <button
            type="button"
            class="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            @click="handleLogout"
          >
            <LogOut class="w-4 h-4 text-[#6B7280]" />
            <span>Keluar</span>
          </button>
        </section>
      </div>
    </div>
  </div>
</template>
