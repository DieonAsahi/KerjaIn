<script setup lang="ts">
import { computed } from 'vue'
import {
  Award,
  Camera,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-vue-next'

const route = useRoute()
const { getPublicPassportByCode } = useKerjaInState()

const codeParam = computed(() => String(route.params.code || '').trim())
const passport = computed(() => getPublicPassportByCode(codeParam.value))

const maxAppreciationCount = computed(() => {
  if (!passport.value) return 1
  const counts = passport.value.appreciationTags.map(t => t.count)
  return Math.max(1, ...counts)
})
</script>

<template>
  <div class="min-h-screen bg-[#F5F4F0] text-[#111827]">
    <!-- Header Tipis Publik -->
    <header class="bg-white border-b border-[#E4E4E7]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <NuxtLink
          to="/beranda"
          class="inline-flex items-center gap-2 min-h-[44px]"
        >
          <div class="w-8 h-8 rounded-lg bg-[#18181B] flex items-center justify-center shrink-0">
            <MapPin class="w-4 h-4 text-white" stroke-width="2" />
          </div>
          <span class="text-base font-semibold text-[#18181B]">
            KerjaIn
          </span>
        </NuxtLink>

        <NuxtLink
          to="/login"
          class="min-h-[44px] px-4 py-2 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center transition-colors"
        >
          Masuk / Daftar
        </NuxtLink>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      <template v-if="passport">
        <!-- Kartu Paspor Kerja Digital (Read-Only) -->
        <section
          aria-labelledby="public-paspor-title"
          class="rounded-xl bg-white border border-[#E4E4E7] overflow-hidden"
        >
          <div class="bg-[#18181B] text-white p-5 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[11px] font-medium tracking-wider uppercase text-white/80">
                PASPOR KERJA DIGITAL
              </span>
              <span class="text-xs font-medium text-white/90 tabular-nums">
                {{ passport.workerCode }}
              </span>
            </div>

            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-14 h-14 rounded-xl border border-white/30 bg-white/15 text-white font-semibold text-xl flex items-center justify-center shrink-0">
                {{ passport.fullName.charAt(0) }}
              </div>
              <div class="min-w-0">
                <h1
                  id="public-paspor-title"
                  class="text-lg sm:text-xl font-semibold text-white truncate"
                >
                  {{ passport.fullName }}
                </h1>
                <p class="text-xs sm:text-sm font-normal text-white/85 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin class="w-3.5 h-3.5 shrink-0 text-white/80" />
                  <span class="truncate">{{ passport.kelurahan }}</span>
                </p>
              </div>
            </div>
          </div>

          <div class="p-5 sm:p-6 space-y-5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs text-[#6B7280]">Status Identitas</span>
              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border"
                :class="
                  passport.isKtpVerified
                    ? 'bg-[#F0F7F6] border-[#18181B] text-[#18181B]'
                    : 'bg-[#F5F4F0] border-[#E4E4E7] text-[#6B7280]'
                "
              >
                <ShieldCheck v-if="passport.isKtpVerified" class="w-3.5 h-3.5 shrink-0" />
                <span>{{ passport.isKtpVerified ? 'KTP Terverifikasi' : 'KTP Belum Diverifikasi' }}</span>
              </span>
            </div>

            <!-- 3 Metrik Utama -->
            <div class="grid grid-cols-3 gap-3">
              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3 text-center">
                <div class="text-lg font-semibold text-[#18181B] tabular-nums">
                  {{ passport.completedJobsCount }}
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5">
                  Proyek Selesai
                </div>
              </div>

              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3 text-center">
                <div class="text-lg font-semibold text-[#111827] tabular-nums">
                  {{ passport.checkInRate }}%
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5">
                  Check-In
                </div>
              </div>

              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3 text-center">
                <div class="text-lg font-semibold text-[#111827] inline-flex items-center justify-center gap-1 tabular-nums">
                  <Star class="w-4 h-4 fill-[#18181B] text-[#18181B] shrink-0" />
                  <span>{{ passport.avgRating }}</span>
                </div>
                <div class="text-[11px] font-normal text-[#6B7280] mt-0.5">
                  Rating
                </div>
              </div>
            </div>

            <!-- Bar Apresiasi Warga Terverifikasi -->
            <div class="space-y-2.5">
              <div class="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                <Award class="w-4 h-4 text-[#18181B] shrink-0" />
                <span>Apresiasi Warga Terverifikasi</span>
              </div>
              <div class="space-y-2.5">
                <div
                  v-for="tag in passport.appreciationTags"
                  :key="tag.label"
                  class="space-y-1"
                >
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="font-medium text-[#111827]">{{ tag.label }}</span>
                    <span class="font-semibold text-[#18181B] tabular-nums">{{ tag.count }}x</span>
                  </div>
                  <div class="h-1.5 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
                    <div
                      class="h-full rounded-full bg-[#18181B]"
                      :style="{ width: `${Math.max(12, Math.round((tag.count / maxAppreciationCount) * 100))}%` }"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Galeri Hasil Kerja -->
        <section
          v-if="passport.milestoneAfterUrls.length > 0"
          class="rounded-xl bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-3"
        >
          <h2 class="text-sm font-semibold text-[#111827] inline-flex items-center gap-1.5">
            <Camera class="w-4 h-4 text-[#18181B]" />
            <span>Galeri Hasil Kerja</span>
          </h2>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div
              v-for="item in passport.milestoneAfterUrls"
              :key="item.id"
              class="rounded-lg border border-[#E4E4E7] bg-[#F5F4F0] overflow-hidden"
            >
              <img
                :src="item.url"
                :alt="item.jobTitle"
                class="w-full h-28 object-cover"
              >
              <div class="p-2.5">
                <div class="text-xs font-medium text-[#111827] truncate">
                  {{ item.jobTitle }}
                </div>
                <div class="text-[11px] text-[#6B7280] truncate">
                  {{ item.dateLabel }}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Ulasan Terbaru -->
        <section
          v-if="passport.recentReviews.length > 0"
          class="rounded-xl bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-3.5"
        >
          <h2 class="text-sm font-semibold text-[#111827]">
            Ulasan Pemberi Kerja Terbaru
          </h2>
          <div class="space-y-3">
            <article
              v-for="rev in passport.recentReviews"
              :key="rev.id"
              class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-4 space-y-2"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="text-xs font-semibold text-[#111827]">
                  {{ rev.jobTitle }}
                </div>
                <span class="inline-flex items-center gap-1 text-xs font-semibold text-[#18181B] tabular-nums">
                  <Star class="w-3.5 h-3.5 fill-[#18181B] text-[#18181B]" />
                  <span>{{ rev.rating }}.0 / 5.0</span>
                </span>
              </div>
              <p class="text-xs text-[#111827] leading-relaxed">
                "{{ rev.comment }}"
              </p>
              <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                <span>{{ rev.employerName }}</span>
                <span>{{ rev.submittedAt }}</span>
              </div>
            </article>
          </div>
        </section>
      </template>

      <!-- State Kosong Jika Kode Tidak Ditemukan -->
      <section
        v-else
        class="rounded-xl bg-white border border-[#E4E4E7] p-8 text-center space-y-3"
      >
        <MapPin class="w-8 h-8 text-[#6B7280] mx-auto" />
        <h1 class="text-base font-semibold text-[#111827]">
          Paspor Kerja Tidak Ditemukan
        </h1>
        <p class="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
          Kode Paspor Kerja "{{ codeParam }}" tidak terdaftar atau sudah tidak aktif.
        </p>
        <NuxtLink
          to="/beranda"
          class="inline-flex min-h-[44px] px-5 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white text-xs sm:text-sm font-medium items-center justify-center transition-colors"
        >
          Kembali ke Beranda
        </NuxtLink>
      </section>
    </main>
  </div>
</template>
