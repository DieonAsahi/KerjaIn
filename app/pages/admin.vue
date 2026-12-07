<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Flag,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserX,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'admin'],
})

const router = useRouter()

const {
  currentUser,
  communityUsers,
  reports,
  jobReports,
  adminApproveKtp,
  adminToggleAccountStatus,
  adminSendOfficialWarning,
  adminResolveReport,
  adminTakedownJob,
  adminDismissJobReport,
} = useKerjaInState()

type AdminTab = 'moderasi' | 'laporan_lowongan'

const activeTab = ref<AdminTab>('moderasi')
const warningDrafts = ref<Record<string, string>>({})

const openJobReportsCount = computed(
  () => jobReports.value.filter(r => r.status === 'open').length,
)

function getWarningDraft(reportId: string, targetName: string): string {
  if (!warningDrafts.value[reportId]) {
    warningDrafts.value[reportId] =
      `Mohon segera konfirmasi kronologi laporan ini kepada ${targetName}. Pelanggaran kesepakatan kerja berulang dapat mengakibatkan penonaktifan akun.`
  }
  return warningDrafts.value[reportId]!
}

function sendWarningAndOpenChat(reportId: string, targetName: string) {
  const text = getWarningDraft(reportId, targetName)
  adminSendOfficialWarning({
    reportId,
    targetName,
    warningText: text,
  })
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
    <div>
      <NuxtLink
        to="/profil"
        class="min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#E4E4E7] hover:bg-[#F5F4F0] text-[#111827] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Kembali ke Profil</span>
      </NuxtLink>
    </div>

    <div>
      <h1 class="text-lg sm:text-xl font-semibold text-[#111827] flex items-center gap-2">
        <ShieldAlert class="w-5 h-5 text-[#18181B]" />
        <span>Panel Moderasi Admin KerjaIn</span>
      </h1>
      <p class="text-xs sm:text-sm font-normal text-[#6B7280] mt-0.5">
        Tinjau komplain warga, laporan lowongan tidak wajar, verifikasi KTP pekerja, dan kirim pesan teguran resmi.
      </p>
    </div>

    <!-- Tab Navigasi Admin -->
    <div
      role="tablist"
      aria-label="Tab Panel Admin"
      class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F5F4F0] border border-[#E4E4E7] max-w-xl"
    >
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'moderasi'"
        class="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm transition-colors"
        :class="
          activeTab === 'moderasi'
            ? 'bg-white border border-[#E4E4E7] text-[#111827] font-semibold'
            : 'text-[#6B7280] hover:text-[#111827] font-medium'
        "
        @click="activeTab = 'moderasi'"
      >
        Komplain & KTP ({{ reports.length }})
      </button>

      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'laporan_lowongan'"
        class="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
        :class="
          activeTab === 'laporan_lowongan'
            ? 'bg-white border border-[#E4E4E7] text-[#111827] font-semibold'
            : 'text-[#6B7280] hover:text-[#111827] font-medium'
        "
        @click="activeTab = 'laporan_lowongan'"
      >
        <span>Laporan Lowongan</span>
        <span
          v-if="openJobReportsCount > 0"
          class="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-semibold"
        >
          {{ openJobReportsCount }}
        </span>
      </button>
    </div>

    <div
      v-if="activeTab === 'moderasi'"
      class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      <!-- 1. Laporan Komplain Masuk -->
      <section class="lg:col-span-7 space-y-3">
        <h2 class="text-sm font-semibold text-[#111827]">
          1. Laporan Komplain Masuk ({{ reports.length }})
        </h2>

        <div v-if="reports.length > 0" class="space-y-3">
          <article
            v-for="rep in reports"
            :key="rep.id"
            class="rounded-xl bg-white border border-[#E4E4E7] p-4 space-y-3"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-[#111827]">
                Ref {{ rep.refNumber }} • {{ rep.jobTitle }}
              </span>
              <span
                class="px-2.5 py-0.5 rounded-md text-[11px] font-medium border"
                :class="
                  rep.status === 'resolved'
                    ? 'bg-[#F0F7F6] border-[#18181B] text-[#18181B]'
                    : 'bg-red-50 border-red-200 text-red-700'
                "
              >
                {{
                  rep.status === 'resolved'
                    ? 'Selesai'
                    : rep.status === 'investigating'
                      ? 'Teguran Terkirim'
                      : 'Laporan Baru'
                }}
              </span>
            </div>

            <div class="text-xs text-[#6B7280] space-y-1">
              <div>
                Pelapor: <span class="font-medium text-[#111827]">{{ rep.reporterName }}</span>
                • Terlapor: <span class="font-medium text-red-700">{{ rep.reportedUserName }}</span>
              </div>
              <div class="font-medium text-[#111827] flex items-center gap-1">
                <AlertTriangle class="w-3.5 h-3.5 text-red-600" />
                <span>{{ rep.reason }}</span>
              </div>
            </div>

            <p class="text-xs font-normal text-[#111827] bg-[#F5F4F0] border border-[#E4E4E7] rounded-lg p-3">
              "{{ rep.chronology }}"
            </p>

            <div
              v-if="rep.adminActionNote"
              class="text-[11px] font-medium text-[#18181B] bg-[#F0F7F6] border border-[#E4E4E7] rounded-lg px-3 py-2"
            >
              Catatan Admin: {{ rep.adminActionNote }}
            </div>

            <div v-if="rep.status !== 'resolved'" class="space-y-2 pt-1">
              <textarea
                :value="getWarningDraft(rep.id, rep.reportedUserName)"
                rows="2"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                @input="warningDrafts[rep.id] = ($event.target as HTMLTextAreaElement).value"
              />
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="min-h-[44px] px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  @click="sendWarningAndOpenChat(rep.id, rep.reportedUserName)"
                >
                  <Send class="w-3.5 h-3.5 shrink-0" />
                  <span>Kirim Teguran Resmi</span>
                </button>
                <button
                  type="button"
                  class="min-h-[44px] px-3 py-2 rounded-lg border border-[#18181B] bg-[#F0F7F6] text-[#18181B] text-xs font-medium flex items-center justify-center gap-1.5"
                  @click="adminResolveReport(rep.id)"
                >
                  <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
                  <span>Tandai Selesai</span>
                </button>
              </div>
            </div>
          </article>
        </div>

        <button
          type="button"
          class="w-full min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-xs font-medium text-[#18181B] transition-colors"
          @click="router.push('/obrolan')"
        >
          Lihat Pesan Teguran di Tab Obrolan →
        </button>
      </section>

      <!-- 2. Verifikasi KTP & Kontrol Akun -->
      <section class="lg:col-span-5 space-y-3">
        <h2 class="text-sm font-semibold text-[#111827]">
          2. Antrean Verifikasi KTP & Status Akun
        </h2>

        <!-- Akun Pengguna Aktif -->
        <div class="rounded-xl bg-white border border-[#E4E4E7] p-4 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-sm font-semibold text-[#111827]">
              {{ currentUser.name }} (Anda)
            </div>
            <div class="text-xs font-normal text-[#6B7280]">
              Status KTP: {{ currentUser.ktpStatus }} • Akun: {{ currentUser.accountStatus }}
            </div>
          </div>
          <button
            v-if="currentUser.ktpStatus !== 'verified'"
            type="button"
            class="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#18181B] text-white text-xs font-medium shrink-0"
            @click="adminApproveKtp(currentUser.id)"
          >
            Setujui KTP
          </button>
          <span
            v-else
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F0F7F6] text-[#18181B] text-xs font-medium shrink-0"
          >
            <ShieldCheck class="w-3.5 h-3.5" />
            Terverifikasi
          </span>
        </div>

        <!-- Daftar Pengguna Komunitas -->
        <div
          v-for="usr in communityUsers"
          :key="usr.id"
          class="rounded-xl bg-white border border-[#E4E4E7] p-4 space-y-2.5"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-[#111827]">
                {{ usr.name }}
              </div>
              <div class="text-xs font-normal text-[#6B7280]">
                {{ usr.areaLabel }} • NIK {{ usr.ktpNumberMasked }}
              </div>
            </div>
            <span
              class="px-2.5 py-0.5 rounded-md text-[11px] font-medium border"
              :class="
                usr.accountStatus === 'active'
                  ? 'bg-[#F0F7F6] border-[#18181B] text-[#18181B]'
                  : 'bg-red-50 border-red-200 text-red-700'
              "
            >
              {{ usr.accountStatus === 'active' ? 'Aktif' : 'Dinonaktifkan' }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 transition-colors"
              :class="
                usr.ktpStatus === 'verified'
                  ? 'bg-[#F0F7F6] border-[#E4E4E7] text-[#18181B]'
                  : 'bg-[#18181B] border-[#18181B] text-white'
              "
              :disabled="usr.ktpStatus === 'verified'"
              @click="adminApproveKtp(usr.id)"
            >
              <ShieldCheck class="w-4 h-4" />
              <span>{{ usr.ktpStatus === 'verified' ? 'KTP Terverifikasi' : 'Setujui KTP' }}</span>
            </button>

            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 transition-colors"
              :class="
                usr.accountStatus === 'active'
                  ? 'bg-white border-red-200 text-red-700 hover:bg-red-50'
                  : 'bg-[#18181B] border-[#18181B] text-white'
              "
              @click="adminToggleAccountStatus(usr.id)"
            >
              <UserX class="w-4 h-4" />
              <span>{{ usr.accountStatus === 'active' ? 'Nonaktifkan Akun' : 'Aktifkan Akun' }}</span>
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- TAB 2: LAPORAN LOWONGAN TIDAK WAJAR -->
    <section
      v-else
      role="tabpanel"
      aria-label="Daftar Laporan Lowongan"
      class="space-y-4"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-sm font-semibold text-[#111827] flex items-center gap-1.5">
          <Flag class="w-4 h-4 text-[#18181B]" />
          <span>Laporan Lowongan Masuk ({{ jobReports.length }})</span>
        </h2>
        <span class="text-xs text-[#6B7280]">
          {{ openJobReportsCount }} menunggu tinjauan
        </span>
      </div>

      <div v-if="jobReports.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <article
          v-for="jrep in jobReports"
          :key="jrep.id"
          class="rounded-xl bg-white border border-[#E4E4E7] p-5 space-y-3"
        >
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-medium text-[#6B7280]">
                Ref {{ jrep.jobRefCode }} • {{ jrep.createdAt }}
              </div>
              <h3 class="text-sm sm:text-base font-semibold text-[#111827] mt-0.5">
                {{ jrep.jobTitle }}
              </h3>
              <div class="text-xs text-[#6B7280] mt-0.5">
                Pemberi Kerja: <span class="font-medium text-[#111827]">{{ jrep.employerName }}</span>
                • {{ jrep.wageSummary }}
              </div>
            </div>

            <span
              class="px-2.5 py-0.5 rounded-md text-[11px] font-medium border shrink-0"
              :class="
                jrep.status === 'taken_down'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : jrep.status === 'dismissed'
                    ? 'bg-[#F5F4F0] border-[#E4E4E7] text-[#6B7280]'
                    : 'bg-red-50 border-red-200 text-red-700'
              "
            >
              {{
                jrep.status === 'taken_down'
                  ? 'Diturunkan'
                  : jrep.status === 'dismissed'
                    ? 'Diabaikan'
                    : 'Perlu Tinjauan'
              }}
            </span>
          </div>

          <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5 space-y-1">
            <div class="text-xs font-semibold text-red-700 flex items-center gap-1.5">
              <AlertTriangle class="w-3.5 h-3.5 shrink-0" />
              <span>{{ jrep.reason }}</span>
            </div>
            <p class="text-xs text-[#111827] leading-relaxed">
              "{{ jrep.note }}"
            </p>
            <div class="text-[11px] text-[#6B7280]">
              Pelapor: {{ jrep.reporterName }}
            </div>
          </div>

          <div
            v-if="jrep.adminActionNote"
            class="text-[11px] font-medium text-[#18181B] bg-[#F0F7F6] border border-[#E4E4E7] rounded-lg px-3 py-2"
          >
            {{ jrep.adminActionNote }}
          </div>

          <div v-if="jrep.status === 'open'" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              @click="adminTakedownJob(jrep.id)"
            >
              <Trash2 class="w-3.5 h-3.5 shrink-0" />
              <span>Turunkan Lowongan</span>
            </button>

            <button
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-[#111827] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              @click="adminDismissJobReport(jrep.id)"
            >
              <CheckCircle2 class="w-3.5 h-3.5 shrink-0 text-[#6B7280]" />
              <span>Abaikan</span>
            </button>
          </div>
        </article>
      </div>

      <div
        v-else
        class="rounded-xl bg-white border border-[#E4E4E7] p-8 text-center text-xs text-[#6B7280]"
      >
        Belum ada laporan lowongan masuk.
      </div>
    </section>
  </div>
</template>
