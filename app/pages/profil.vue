<script setup lang="ts">
import { ref } from 'vue'
import {
  Award,
  CheckCircle2,
  ChevronRight,
  LogOut,
  MapPin,
  RotateCcw,
  ShieldAlert,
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
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="lg:col-span-7 space-y-5">
    <!-- Kartu Profil & Rekam Jejak Digital -->
    <section class="rounded-2xl bg-white border border-[#E5E2DC] p-5 space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-12 h-12 rounded-2xl bg-[#0F5C54] text-white font-semibold text-lg flex items-center justify-center shrink-0">
            {{ currentUser.name.charAt(0) }}
          </div>
          <div class="min-w-0">
            <h1 class="text-base font-semibold text-[#1C1B18] truncate">
              {{ currentUser.name }}
            </h1>
            <p class="text-xs font-normal text-[#5C5850] truncate">
              {{ currentUser.email }}
            </p>
            <div class="mt-1 flex items-center gap-1.5">
              <span
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                :class="
                  currentUser.ktpStatus === 'verified'
                    ? 'bg-[#EDF5F4] border-[#AED4CE] text-[#0F5C54]'
                    : currentUser.ktpStatus === 'pending'
                      ? 'bg-[#FDF3EE] border-[#F0BEA7] text-[#C85A32]'
                      : 'bg-[#F6F5F1] border-[#E5E2DC] text-[#5C5850]'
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
      <div class="grid grid-cols-2 gap-3 pt-2 border-t border-dashed border-[#E5E2DC]">
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E5E2DC] p-3">
          <div class="text-[11px] font-normal text-[#5C5850]">
            Proyek Selesai
          </div>
          <div class="text-lg font-semibold text-[#0F5C54] mt-0.5">
            {{ currentUser.totalCompletedJobs }} Kerja
          </div>
        </div>
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E5E2DC] p-3">
          <div class="text-[11px] font-normal text-[#5C5850]">
            Rata-Rata Rating
          </div>
          <div class="text-lg font-semibold text-[#C85A32] mt-0.5 flex items-center gap-1">
            <Star class="w-4 h-4 fill-[#C85A32] text-[#C85A32]" />
            <span>{{ currentUser.avgRating }} / 5</span>
          </div>
        </div>
      </div>

      <!-- Tag Apresiasi Terkumpul -->
      <div class="space-y-2">
        <div class="text-xs font-medium text-[#1C1B18] flex items-center gap-1.5">
          <Award class="w-4 h-4 text-[#0F5C54]" />
          <span>Tag Apresiasi Warga (Pengganti CV)</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="tag in currentUser.appreciationTags"
            :key="tag.label"
            class="px-2.5 py-1 rounded-xl bg-[#EDF5F4] border border-[#AED4CE] text-[#0F5C54] text-xs font-medium"
          >
            {{ tag.label }} ({{ tag.count }})
          </span>
        </div>
      </div>
    </section>

    <!-- Alamat Acuan & Preferensi Kerja -->
    <section class="rounded-2xl bg-white border border-[#E5E2DC] p-4 space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div class="space-y-1">
          <div class="text-xs font-semibold text-[#1C1B18] flex items-center gap-1.5">
            <MapPin class="w-4 h-4 text-[#0F5C54]" />
            Alamat Acuan Utama
          </div>
          <div class="text-xs font-medium text-[#0F5C54]">
            {{ currentUser.areaLabel }}
          </div>
          <p class="text-xs font-normal text-[#5C5850] leading-relaxed">
            {{ currentUser.exactAddress }}
          </p>
        </div>
      </div>

      <div class="rounded-xl bg-[#F6F5F1] border border-[#E5E2DC] p-3 text-xs font-normal text-[#1C1B18] space-y-1">
        <div>Keahlian: {{ activeSkillsSummary }}</div>
        <div>Radius Notifikasi: {{ workerPrefs.workRadiusKm }} km</div>
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          class="min-h-[44px] px-3 py-2 rounded-xl border border-[#0F5C54] bg-[#EDF5F4] text-[#0F5C54] text-xs font-medium flex items-center justify-center gap-1.5"
          @click="openSplash"
        >
          <SlidersHorizontal class="w-4 h-4" />
          <span>Preferensi Kerja</span>
        </button>

        <NuxtLink
          to="/onboarding-profil"
          class="min-h-[44px] px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-[#1C1B18] text-xs font-medium flex items-center justify-center"
        >
          Ubah Alamat
        </NuxtLink>
      </div>
    </section>
      </div>

      <div class="lg:col-span-5 space-y-5">

    <!-- Form Unggah / Simulasi Verifikasi KTP -->
    <section class="rounded-2xl bg-white border border-[#E5E2DC] p-4 space-y-3.5">
      <div>
        <h2 class="text-sm font-semibold text-[#1C1B18]">
          Verifikasi KTP (Lencana Kepercayaan)
        </h2>
        <p class="text-xs font-normal text-[#5C5850] mt-0.5">
          Akun terverifikasi KTP lebih cepat dipilih pemberi kerja maupun pekerja sekitar.
        </p>
      </div>

      <div
        v-if="currentUser.ktpStatus === 'verified'"
        class="rounded-xl bg-[#EDF5F4] border border-[#AED4CE] p-3.5 flex items-center gap-2.5 text-xs font-medium text-[#0F5C54]"
      >
        <CheckCircle2 class="w-5 h-5 shrink-0" />
        <span>KTP Anda sudah terverifikasi ({{ currentUser.ktpNumberMasked || '3402••••••••8810' }}).</span>
      </div>

      <div v-else class="space-y-3">
        <div>
          <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
            4 Digit Terakhir NIK KTP
          </label>
          <input
            v-model="nikLast4"
            type="text"
            inputmode="numeric"
            maxlength="4"
            placeholder="8810"
            class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] text-sm font-medium text-[#1C1B18]"
          >
        </div>

        <label class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-dashed border-[#0F5C54] bg-[#F6F5F1] text-xs font-medium text-[#0F5C54] flex items-center justify-center gap-2 cursor-pointer">
          <Upload class="w-4 h-4" />
          <span>{{ selectedFileName || 'Pilih Foto KTP (Simulasi Unggah)' }}</span>
          <input type="file" accept="image/*" class="hidden" @change="handleFileMock">
        </label>

        <div class="grid gap-2.5" :class="isDemoMode ? 'grid-cols-2' : 'grid-cols-1'">
          <button
            type="button"
            class="min-h-[44px] px-3 py-2 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white text-xs font-medium"
            @click="handleSubmitKtp"
          >
            {{ currentUser.ktpStatus === 'pending' ? 'Kirim Ulang KTP' : 'Ajukan Verifikasi' }}
          </button>
          <button
            v-if="isDemoMode"
            type="button"
            class="min-h-[44px] px-3 py-2 rounded-xl border border-[#AED4CE] bg-[#EDF5F4] text-[#0F5C54] text-xs font-medium"
            @click="adminApproveKtp(currentUser.id)"
          >
            Simulasikan Disetujui
          </button>
        </div>
      </div>
    </section>

    <!-- Kontrol Demo Admin & Reset Data (Hanya tampil jika demoMode aktif) -->
    <section
      v-if="isDemoMode"
      class="rounded-2xl bg-[#FAF8F3] border border-[#D6D1C7] p-4 space-y-3"
    >
      <div class="flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-sm font-semibold text-[#1C1B18]">
            Hak Akses Admin (Simulasi)
          </div>
          <p class="text-xs font-normal text-[#5C5850] mt-0.5">
            Aktifkan untuk membuka Panel Moderasi Admin (/admin).
          </p>
        </div>

        <button
          type="button"
          role="switch"
          :aria-checked="currentUser.isAdmin"
          class="min-h-[44px] min-w-[82px] px-3 rounded-xl border text-xs font-medium shrink-0 transition-colors"
          :class="
            currentUser.isAdmin
              ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
              : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
          "
          @click="toggleDemoAdminRole"
        >
          {{ currentUser.isAdmin ? 'Aktif' : 'Nonaktif' }}
        </button>
      </div>

      <NuxtLink
        to="/admin"
        class="rounded-xl bg-white border border-[#E5E2DC] p-3.5 flex items-center justify-between gap-3 hover:bg-[#EDF5F4] transition-colors"
      >
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] text-[#C85A32] flex items-center justify-center shrink-0">
            <ShieldAlert class="w-5 h-5" />
          </div>
          <div>
            <div class="text-sm font-semibold text-[#1C1B18]">
              Panel Simulasi Admin
            </div>
            <div class="text-xs font-normal text-[#5C5850]">
              Tinjau laporan komplain, setujui KTP, & kirim teguran resmi
            </div>
          </div>
        </div>
        <ChevronRight class="w-5 h-5 text-[#5C5850] shrink-0" />
      </NuxtLink>

      <button
        type="button"
        class="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#E5E2DC] bg-white hover:bg-[#F6F5F1] text-[#1C1B18] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
        @click="resetDemoData"
      >
        <RotateCcw class="w-4 h-4 text-[#5C5850]" />
        <span>Reset Data Demo ke Kondisi Awal</span>
      </button>
    </section>

    <!-- Tombol Keluar -->
    <button
      type="button"
      class="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-[#F0BEA7] bg-white hover:bg-[#FDF3EE] text-[#C85A32] font-medium text-sm flex items-center justify-center gap-2 transition-colors"
      @click="handleLogout"
    >
      <LogOut class="w-4 h-4" />
      <span>Keluar & Ganti Akun Google</span>
    </button>
      </div>
    </div>
  </div>
</template>
