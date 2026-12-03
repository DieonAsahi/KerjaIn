<script setup lang="ts">
import { ref } from 'vue'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Send,
  ShieldAlert,
  ShieldCheck,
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
  adminApproveKtp,
  adminToggleAccountStatus,
  adminSendOfficialWarning,
  adminResolveReport,
} = useKerjaInState()

const warningDrafts = ref<Record<string, string>>({})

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
        class="min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F8F8F6] text-[#111827] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Kembali ke Profil</span>
      </NuxtLink>
    </div>

    <div>
      <h1 class="text-lg sm:text-xl font-semibold text-[#111827] flex items-center gap-2">
        <ShieldAlert class="w-5 h-5 text-[#0F5C54]" />
        <span>Panel Moderasi Admin KerjaIn</span>
      </h1>
      <p class="text-xs sm:text-sm font-normal text-[#6B7280] mt-0.5">
        Tinjau komplain warga, verifikasi KTP pekerja, dan kirim pesan teguran resmi ke ruang Obrolan.
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- 1. Laporan Komplain Masuk -->
      <section class="lg:col-span-7 space-y-3">
        <h2 class="text-sm font-semibold text-[#111827]">
          1. Laporan Komplain Masuk ({{ reports.length }})
        </h2>

        <div v-if="reports.length > 0" class="space-y-3">
          <article
            v-for="rep in reports"
            :key="rep.id"
            class="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-3"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-[#111827]">
                Ref {{ rep.refNumber }} • {{ rep.jobTitle }}
              </span>
              <span
                class="px-2.5 py-0.5 rounded-md text-[11px] font-medium border"
                :class="
                  rep.status === 'resolved'
                    ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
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

            <p class="text-xs font-normal text-[#111827] bg-[#F8F8F6] border border-[#E5E7EB] rounded-lg p-3">
              "{{ rep.chronology }}"
            </p>

            <div
              v-if="rep.adminActionNote"
              class="text-[11px] font-medium text-[#0F5C54] bg-[#F0F7F6] border border-[#E5E7EB] rounded-lg px-3 py-2"
            >
              Catatan Admin: {{ rep.adminActionNote }}
            </div>

            <div v-if="rep.status !== 'resolved'" class="space-y-2 pt-1">
              <textarea
                :value="getWarningDraft(rep.id, rep.reportedUserName)"
                rows="2"
                class="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] focus:border-[#0F5C54] focus:outline-none text-xs font-normal text-[#111827]"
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
                  class="min-h-[44px] px-3 py-2 rounded-lg border border-[#0F5C54] bg-[#F0F7F6] text-[#0F5C54] text-xs font-medium flex items-center justify-center gap-1.5"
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
          class="w-full min-h-[44px] rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-xs font-medium text-[#0F5C54] transition-colors"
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
        <div class="rounded-xl bg-white border border-[#E5E7EB] p-4 flex items-center justify-between gap-3">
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
            class="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0F5C54] text-white text-xs font-medium shrink-0"
            @click="adminApproveKtp(currentUser.id)"
          >
            Setujui KTP
          </button>
          <span
            v-else
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F0F7F6] text-[#0F5C54] text-xs font-medium shrink-0"
          >
            <ShieldCheck class="w-3.5 h-3.5" />
            Terverifikasi
          </span>
        </div>

        <!-- Daftar Pengguna Komunitas -->
        <div
          v-for="usr in communityUsers"
          :key="usr.id"
          class="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-2.5"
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
                  ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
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
                  ? 'bg-[#F0F7F6] border-[#E5E7EB] text-[#0F5C54]'
                  : 'bg-[#0F5C54] border-[#0F5C54] text-white'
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
                  : 'bg-[#0F5C54] border-[#0F5C54] text-white'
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
  </div>
</template>
