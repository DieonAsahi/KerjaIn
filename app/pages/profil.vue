<script setup lang="ts">
import { ref } from 'vue'
import {
  Award,
  CheckCircle2,
  ChevronRight,
  LogOut,
  MapPin,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Upload,
} from 'lucide-vue-next'

definePageMeta({
  middleware: 'auth',
})

const router = useRouter()

const {
  currentUser,
  workerPrefs,
  activeSkillsSummary,
  isDemoMode,
  openSplash,
  submitKtpVerification,
  adminApproveKtp,
  toggleDemoAdminRole,
  resetDemoData,
  logoutUser,
} = useKerjaInState()

const nikLast4 = ref('8810')
const selectedFileName = ref('')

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

function handleLogout() {
  logoutUser()
  router.push('/login')
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="lg:col-span-7 space-y-5">
        <!-- Kartu Profil & Rekam Jejak Digital -->
        <section class="rounded-xl bg-white border border-[#E5E7EB] p-5 space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-xl bg-[#0F5C54] text-white font-semibold text-lg flex items-center justify-center shrink-0">
                {{ currentUser.name.charAt(0) }}
              </div>
              <div class="min-w-0">
                <h1 class="text-base font-semibold text-[#111827] truncate">
                  {{ currentUser.name }}
                </h1>
                <p class="text-xs font-normal text-[#6B7280] truncate">
                  {{ currentUser.email }}
                </p>
                <div class="mt-1.5 flex items-center gap-1.5">
                  <span
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-medium border"
                    :class="
                      currentUser.ktpStatus === 'verified'
                        ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
                        : 'bg-[#F8F8F6] border-[#E5E7EB] text-[#6B7280]'
                    "
                  >
                    <ShieldCheck v-if="currentUser.ktpStatus === 'verified'" class="w-3.5 h-3.5" />
                    {{
                      currentUser.ktpStatus === 'verified'
                        ? 'KTP Terverifikasi'
                        : currentUser.ktpStatus === 'pending'
                          ? 'KTP Menunggu Verifikasi'
                          : 'KTP Belum Diverifikasi'
                    }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Rekam Jejak Digital (Pengganti CV) -->
          <div class="grid grid-cols-2 gap-3 pt-3 border-t border-gray-200">
            <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3">
              <div class="text-[11px] font-normal text-[#6B7280]">
                Proyek Selesai
              </div>
              <div class="text-lg font-semibold text-[#0F5C54] mt-0.5">
                {{ currentUser.totalCompletedJobs }} Kerja
              </div>
            </div>
            <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3">
              <div class="text-[11px] font-normal text-[#6B7280]">
                Rata-Rata Rating
              </div>
              <div class="text-lg font-semibold text-[#111827] mt-0.5 flex items-center gap-1">
                <Star class="w-4 h-4 fill-[#0F5C54] text-[#0F5C54]" />
                <span>{{ currentUser.avgRating }} / 5</span>
              </div>
            </div>
          </div>

          <!-- Tag Apresiasi Terkumpul -->
          <div class="space-y-2">
            <div class="text-xs font-medium text-[#111827] flex items-center gap-1.5">
              <Award class="w-4 h-4 text-[#0F5C54]" />
              <span>Tag Apresiasi Warga (Pengganti CV)</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="tag in currentUser.appreciationTags"
                :key="tag.label"
                class="px-2.5 py-1 rounded-md bg-[#F8F8F6] border border-[#E5E7EB] text-[#111827] text-xs font-medium"
              >
                {{ tag.label }} ({{ tag.count }})
              </span>
            </div>
          </div>
        </section>

        <!-- Alamat Acuan & Preferensi Kerja -->
        <section class="rounded-xl bg-white border border-[#E5E7EB] p-5 space-y-3">
          <div class="space-y-1">
            <div class="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
              <MapPin class="w-4 h-4 text-[#0F5C54]" />
              Alamat Acuan Utama
            </div>
            <div class="text-xs font-medium text-[#0F5C54]">
              {{ currentUser.areaLabel }}
            </div>
            <p class="text-xs font-normal text-[#6B7280] leading-relaxed">
              {{ currentUser.exactAddress }}
            </p>
          </div>

          <div class="rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] p-3 text-xs font-normal text-[#111827] space-y-1">
            <div>Keahlian: {{ activeSkillsSummary }}</div>
            <div>Radius Notifikasi: {{ workerPrefs.workRadiusKm }} km</div>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg border border-[#0F5C54] bg-[#F0F7F6] text-[#0F5C54] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              @click="openSplash"
            >
              <SlidersHorizontal class="w-4 h-4" />
              <span>Preferensi Kerja</span>
            </button>

            <NuxtLink
              to="/onboarding-profil"
              class="min-h-[44px] px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] text-xs font-medium flex items-center justify-center transition-colors"
            >
              Ubah Alamat
            </NuxtLink>
          </div>
        </section>
      </div>

      <div class="lg:col-span-5 space-y-5">
        <!-- Form Unggah / Verifikasi KTP -->
        <section class="rounded-xl bg-white border border-[#E5E7EB] p-5 space-y-3.5">
          <div>
            <h2 class="text-sm font-semibold text-[#111827]">
              Verifikasi KTP
            </h2>
            <p class="text-xs font-normal text-[#6B7280] mt-0.5">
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

          <div v-else class="space-y-3">
            <div>
              <label class="block text-xs font-medium text-[#111827] mb-1.5">
                4 Digit Terakhir NIK KTP
              </label>
              <input
                v-model="nikLast4"
                type="text"
                inputmode="numeric"
                maxlength="4"
                placeholder="8810"
                class="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] focus:border-[#0F5C54] focus:outline-none text-sm font-medium text-[#111827]"
              >
            </div>

            <label class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-dashed border-[#E5E7EB] bg-[#F8F8F6] hover:bg-gray-100 text-xs font-medium text-[#111827] flex items-center justify-center gap-2 cursor-pointer transition-colors">
              <Upload class="w-4 h-4 text-[#6B7280]" />
              <span>{{ selectedFileName || 'Pilih Foto KTP' }}</span>
              <input type="file" accept="image/*" class="hidden" @change="handleFileMock">
            </label>

            <div class="grid gap-2.5" :class="isDemoMode ? 'grid-cols-2' : 'grid-cols-1'">
              <button
                type="button"
                class="min-h-[44px] px-3 py-2 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-xs font-medium transition-colors"
                @click="handleSubmitKtp"
              >
                {{ currentUser.ktpStatus === 'pending' ? 'Kirim Ulang KTP' : 'Ajukan Verifikasi' }}
              </button>
              <button
                v-if="isDemoMode"
                type="button"
                class="min-h-[44px] px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] text-xs font-medium transition-colors"
                @click="adminApproveKtp(currentUser.id)"
              >
                Simulasikan Disetujui
              </button>
            </div>
          </div>
        </section>

        <!-- Kontrol Demo Admin & Reset Data -->
        <section
          v-if="isDemoMode"
          class="rounded-xl bg-white border border-[#E5E7EB] p-5 space-y-3"
        >
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-semibold text-[#111827]">
                Hak Akses Admin (Simulasi)
              </div>
              <p class="text-xs font-normal text-[#6B7280] mt-0.5">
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

          <NuxtLink
            to="/admin"
            class="min-h-[44px] rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-gray-100 transition-colors"
          >
            <div>
              <div class="text-xs font-semibold text-[#111827]">
                Panel Moderasi Admin
              </div>
              <div class="text-[11px] font-normal text-[#6B7280]">
                Tinjau laporan komplain, setujui KTP, & kirim teguran resmi
              </div>
            </div>
            <ChevronRight class="w-4 h-4 text-[#6B7280] shrink-0" />
          </NuxtLink>

          <button
            type="button"
            class="w-full min-h-[44px] px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
            @click="resetDemoData"
          >
            <RotateCcw class="w-4 h-4 text-[#6B7280]" />
            <span>Reset Data Demo ke Kondisi Awal</span>
          </button>
        </section>

        <!-- Tombol Keluar -->
        <button
          type="button"
          class="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#111827] font-medium text-sm flex items-center justify-center gap-2 transition-colors"
          @click="handleLogout"
        >
          <LogOut class="w-4 h-4 text-[#6B7280]" />
          <span>Keluar & Ganti Akun</span>
        </button>
      </div>
    </div>
  </div>
</template>
