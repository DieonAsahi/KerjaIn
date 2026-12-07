<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  BellRing,
  CalendarDays,
  Check,
  Compass,
  Wrench,
  X,
} from 'lucide-vue-next'
import {
  DAY_NAMES,
  RADIUS_OPTIONS,
  SKILL_CATEGORIES,
  type DayName,
  type RadiusOption,
  type SkillCategory,
} from '~/composables/useKerjaInState'

const {
  workerPrefs,
  isSplashOpen,
  closeSplash,
  savePreferences,
  skipAsEmployerOnly,
} = useKerjaInState()

const draftAllAround = ref<boolean>(workerPrefs.value.isAllAround)
const draftSkills = ref<SkillCategory[]>([...workerPrefs.value.skills])
const draftEveryDay = ref<boolean>(workerPrefs.value.everyDay)
const draftDays = ref<DayName[]>([...workerPrefs.value.availableDays])
const draftRadius = ref<RadiusOption>(workerPrefs.value.workRadiusKm)

watch(
  isSplashOpen,
  (open) => {
    if (open) {
      draftAllAround.value = workerPrefs.value.isAllAround
      draftSkills.value = [...workerPrefs.value.skills]
      draftEveryDay.value = workerPrefs.value.everyDay
      draftDays.value = [...workerPrefs.value.availableDays]
      draftRadius.value = workerPrefs.value.workRadiusKm
    }
  },
  { immediate: true },
)

function toggleAllAround() {
  draftAllAround.value = !draftAllAround.value
  if (draftAllAround.value) {
    draftSkills.value = [...SKILL_CATEGORIES]
  }
}

function toggleSkill(skill: SkillCategory) {
  if (draftAllAround.value) {
    draftAllAround.value = false
    draftSkills.value = [skill]
    return
  }

  if (draftSkills.value.includes(skill)) {
    draftSkills.value = draftSkills.value.filter(item => item !== skill)
  } else {
    draftSkills.value = [...draftSkills.value, skill]
    if (draftSkills.value.length === SKILL_CATEGORIES.length) {
      draftAllAround.value = true
    }
  }
}

function selectEveryDay() {
  draftEveryDay.value = !draftEveryDay.value
  if (draftEveryDay.value) {
    draftDays.value = [...DAY_NAMES]
  } else {
    draftDays.value = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
  }
}

function toggleDay(day: DayName) {
  if (draftDays.value.includes(day)) {
    if (draftDays.value.length === 1) return
    draftDays.value = draftDays.value.filter(item => item !== day)
    draftEveryDay.value = false
  } else {
    draftDays.value = [...draftDays.value, day]
    draftEveryDay.value = draftDays.value.length === DAY_NAMES.length
  }
}

function handleSave() {
  const safeSkills = draftAllAround.value
    ? [...SKILL_CATEGORIES]
    : draftSkills.value.length > 0
      ? draftSkills.value
      : (['Angkut & Pindahan'] as SkillCategory[])

  savePreferences({
    isAvailableToday: true,
    isAllAround: draftAllAround.value,
    skills: safeSkills,
    everyDay: draftEveryDay.value,
    availableDays: draftEveryDay.value ? [...DAY_NAMES] : draftDays.value,
    workRadiusKm: draftRadius.value,
  })
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isSplashOpen"
        class="fixed inset-0 z-50 bg-[#111827]/40 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="splash-modal-title"
        @click.self="closeSplash"
      >
        <div
          class="w-full max-h-[92dvh] md:max-w-2xl md:rounded-2xl md:max-h-[88vh] bg-white rounded-t-2xl border border-[#E4E4E7] flex flex-col overflow-hidden"
        >
          <!-- Header Sticky -->
          <div class="px-4 sm:px-6 py-3.5 border-b border-[#E4E4E7] bg-white shrink-0">
            <div class="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-2 md:hidden" />
            <div class="flex items-start justify-between gap-2">
              <div>
                <h2
                  id="splash-modal-title"
                  class="text-base font-semibold text-[#111827] leading-snug"
                >
                  Atur Kerja Anda (1 Menit)
                </h2>
                <p class="text-xs text-[#6B7280] mt-0.5 leading-relaxed">
                  Pilih keahlian, hari siap kerja, dan jarak terdekat agar tawaran cocok langsung masuk.
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F5F4F0] shrink-0"
                aria-label="Tutup pengaturan"
                @click="closeSplash"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Body Scrollable -->
          <div class="px-4 sm:px-6 py-4 overflow-y-auto space-y-4 bg-[#F5F4F0] flex-1">
            <!-- a. Pilihan Keahlian -->
            <section aria-labelledby="section-keahlian" class="bg-white rounded-xl border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
              <div class="flex items-center gap-2">
                <Wrench class="w-4 h-4 text-[#18181B]" />
                <h3 id="section-keahlian" class="text-sm font-semibold text-[#111827]">
                  1. Bidang Pekerjaan yang Bisa Anda Kerjakan
                </h3>
              </div>

              <!-- Toggle Bisa Semua Pekerjaan -->
              <button
                type="button"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 transition-colors text-left"
                :class="
                  draftAllAround
                    ? 'bg-[#18181B] border-[#18181B] text-white'
                    : 'bg-[#F5F4F0] border-[#E4E4E7] text-[#111827] hover:bg-gray-100'
                "
                @click="toggleAllAround"
              >
                <div>
                  <div class="text-sm font-medium leading-tight">
                    Bisa Semua Pekerjaan
                  </div>
                  <div
                    class="text-xs font-normal mt-0.5 leading-relaxed"
                    :class="draftAllAround ? 'text-white/80' : 'text-[#6B7280]'"
                  >
                    Terima seluruh 12 jenis pekerjaan harian (serabutan)
                  </div>
                </div>
                <span
                  class="w-5 h-5 rounded-full flex items-center justify-center shrink-0 border"
                  :class="
                    draftAllAround
                      ? 'bg-white text-[#18181B] border-white'
                      : 'bg-white border-[#E4E4E7] text-transparent'
                  "
                >
                  <Check class="w-3.5 h-3.5" stroke-width="2.5" />
                </span>
              </button>

              <!-- Multi-select 12 Kategori -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  v-for="skill in SKILL_CATEGORIES"
                  :key="skill"
                  type="button"
                  class="min-h-[44px] px-3 py-2 rounded-lg border text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors"
                  :class="
                    draftAllAround || draftSkills.includes(skill)
                      ? 'bg-[#F0F7F6] border-[#18181B] text-[#18181B]'
                      : 'bg-white border-[#E4E4E7] text-[#111827] hover:bg-[#F5F4F0]'
                  "
                  @click="toggleSkill(skill)"
                >
                  <span class="leading-tight">{{ skill }}</span>
                  <span
                    class="w-4 h-4 rounded flex items-center justify-center shrink-0 border"
                    :class="
                      draftAllAround || draftSkills.includes(skill)
                        ? 'bg-[#18181B] border-[#18181B] text-white'
                        : 'border-[#E4E4E7] bg-white'
                    "
                  >
                    <Check
                      v-if="draftAllAround || draftSkills.includes(skill)"
                      class="w-3 h-3"
                      stroke-width="2.5"
                    />
                  </span>
                </button>
              </div>
            </section>

            <!-- b. Pilihan Hari Siap Kerja -->
            <section aria-labelledby="section-hari" class="bg-white rounded-xl border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <CalendarDays class="w-4 h-4 text-[#18181B]" />
                  <h3 id="section-hari" class="text-sm font-semibold text-[#111827]">
                    2. Hari Siap Kerja
                  </h3>
                </div>

                <button
                  type="button"
                  class="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                  :class="
                    draftEveryDay
                      ? 'bg-[#18181B] text-white border-[#18181B]'
                      : 'bg-white text-[#111827] border-[#E4E4E7] hover:bg-[#F5F4F0]'
                  "
                  @click="selectEveryDay"
                >
                  {{ draftEveryDay ? 'Setiap Hari ✓' : 'Pilih Setiap Hari' }}
                </button>
              </div>

              <div class="grid grid-cols-4 sm:grid-cols-7 gap-2">
                <button
                  v-for="day in DAY_NAMES"
                  :key="day"
                  type="button"
                  class="min-h-[44px] px-2 py-1.5 rounded-lg border text-xs font-medium transition-colors text-center"
                  :class="
                    draftDays.includes(day)
                      ? 'bg-[#18181B] text-white border-[#18181B]'
                      : 'bg-white text-[#111827] border-[#E4E4E7] hover:bg-[#F5F4F0]'
                  "
                  @click="toggleDay(day)"
                >
                  {{ day }}
                </button>
              </div>
            </section>

            <!-- c. Pilihan Radius Notifikasi -->
            <section aria-labelledby="section-radius" class="bg-white rounded-xl border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
              <div class="flex items-center gap-2">
                <Compass class="w-4 h-4 text-[#18181B]" />
                <h3 id="section-radius" class="text-sm font-semibold text-[#111827]">
                  3. Jarak Notifikasi Lowongan
                </h3>
              </div>

              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="km in RADIUS_OPTIONS"
                  :key="km"
                  type="button"
                  class="min-h-[44px] rounded-lg border font-semibold text-sm transition-colors"
                  :class="
                    draftRadius === km
                      ? 'bg-[#18181B] text-white border-[#18181B]'
                      : 'bg-white text-[#111827] border-[#E4E4E7] hover:bg-[#F5F4F0]'
                  "
                  @click="draftRadius = km"
                >
                  {{ km }} km
                </button>
              </div>
              <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Anda tetap dapat menelusuri semua area melalui filter jangkauan di Beranda.
              </p>
            </section>
          </div>

          <!-- Footer Sticky -->
          <div class="px-4 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-[#E4E4E7] bg-white space-y-1.5 shrink-0">
            <button
              type="button"
              class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
              @click="handleSave"
            >
              <BellRing class="w-4 h-4 shrink-0" />
              <span>Simpan & Aktifkan Notifikasi</span>
            </button>

            <button
              type="button"
              class="w-full min-h-[44px] px-3 py-2 rounded-lg text-[#6B7280] hover:bg-[#F5F4F0] font-medium text-xs underline underline-offset-2 transition-colors"
              @click="skipAsEmployerOnly"
            >
              Lewati, saya hanya ingin cari pekerja
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
