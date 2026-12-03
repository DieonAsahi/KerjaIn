<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  BellRing,
  CalendarDays,
  Check,
  Compass,
  Sparkles,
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
        class="fixed inset-0 z-50 bg-[#1C1B18]/50 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="splash-modal-title"
        @click.self="closeSplash"
      >
        <div
          class="w-full md:max-w-xl max-h-[92vh] bg-white rounded-t-2xl md:rounded-2xl md:my-auto flex flex-col overflow-hidden border border-[#E5E2DC]"
        >
          <!-- Header Bottom Sheet / Dialog -->
          <div class="px-4 pt-3 pb-3 border-b border-[#E5E2DC] bg-white shrink-0">
            <div class="w-10 h-1 rounded-full bg-[#D6D1C7] mx-auto mb-2.5 md:hidden" />
            <div class="flex items-start justify-between gap-2">
              <div>
                <h2
                  id="splash-modal-title"
                  class="text-base font-semibold text-[#1C1B18] leading-snug"
                >
                  Atur Kerja Anda (1 Menit)
                </h2>
                <p class="text-xs font-normal text-[#5C5850] mt-0.5">
                  Pilih keahlian, hari siap kerja, dan jarak terdekat agar tawaran cocok langsung masuk.
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#5C5850] hover:bg-[#F6F5F1] shrink-0"
                aria-label="Tutup pengaturan"
                @click="closeSplash"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Isi Pengaturan 1-Layar -->
          <div class="px-4 py-4 space-y-5 overflow-y-auto bg-[#F6F5F1]">
            <!-- a. Pilihan Keahlian -->
            <section aria-labelledby="section-keahlian" class="bg-white rounded-2xl border border-[#E5E2DC] p-4 space-y-3">
              <div class="flex items-center gap-2">
                <Wrench class="w-4 h-4 text-[#0F5C54]" />
                <h3 id="section-keahlian" class="text-sm font-semibold text-[#1C1B18]">
                  1. Pekerjaan yang Bisa Anda Kerjakan
                </h3>
              </div>

              <!-- Toggle Menonjol: Bisa Semua Pekerjaan -->
              <button
                type="button"
                class="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors text-left"
                :class="
                  draftAllAround
                    ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                    : 'bg-[#EDF5F4] border-[#AED4CE] text-[#1C1B18] hover:bg-[#D4E9E6]'
                "
                @click="toggleAllAround"
              >
                <div class="flex items-center gap-2.5">
                  <Sparkles
                    class="w-5 h-5 shrink-0"
                    :class="draftAllAround ? 'text-[#F0BEA7]' : 'text-[#0F5C54]'"
                  />
                  <div>
                    <div class="text-sm font-semibold leading-tight">
                      Bisa Semua Pekerjaan
                    </div>
                    <div
                      class="text-[11px] font-normal mt-0.5"
                      :class="draftAllAround ? 'text-[#D4E9E6]' : 'text-[#5C5850]'"
                    >
                      Terima semua jenis pekerjaan harian (serabutan)
                    </div>
                  </div>
                </div>
                <span
                  class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border"
                  :class="
                    draftAllAround
                      ? 'bg-white text-[#0F5C54] border-white'
                      : 'bg-white border-[#0F5C54] text-transparent'
                  "
                >
                  <Check class="w-4 h-4" stroke-width="2.5" />
                </span>
              </button>

              <!-- Multi-select 6 Kategori -->
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="skill in SKILL_CATEGORIES"
                  :key="skill"
                  type="button"
                  class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-1.5 transition-colors"
                  :class="
                    draftAllAround || draftSkills.includes(skill)
                      ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                      : 'bg-white border-[#E5E2DC] text-[#1C1B18] hover:bg-[#F6F5F1]'
                  "
                  @click="toggleSkill(skill)"
                >
                  <span class="leading-tight">{{ skill }}</span>
                  <span
                    class="w-4 h-4 rounded flex items-center justify-center shrink-0 border"
                    :class="
                      draftAllAround || draftSkills.includes(skill)
                        ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                        : 'border-[#C5C0B6] bg-white'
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
            <section aria-labelledby="section-hari" class="bg-white rounded-2xl border border-[#E5E2DC] p-4 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <CalendarDays class="w-4 h-4 text-[#0F5C54]" />
                  <h3 id="section-hari" class="text-sm font-semibold text-[#1C1B18]">
                    2. Hari Siap Kerja
                  </h3>
                </div>

                <button
                  type="button"
                  class="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors"
                  :class="
                    draftEveryDay
                      ? 'bg-[#0F5C54] text-white border-[#0F5C54]'
                      : 'bg-white text-[#0F5C54] border-[#0F5C54] hover:bg-[#EDF5F4]'
                  "
                  @click="selectEveryDay"
                >
                  {{ draftEveryDay ? 'Setiap Hari ✓' : 'Pilih Setiap Hari' }}
                </button>
              </div>

              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="day in DAY_NAMES"
                  :key="day"
                  type="button"
                  class="min-h-[44px] px-2 py-1.5 rounded-xl border text-xs font-medium transition-colors text-center"
                  :class="
                    draftDays.includes(day)
                      ? 'bg-[#0F5C54] text-white border-[#0F5C54]'
                      : 'bg-white text-[#1C1B18] border-[#E5E2DC] hover:bg-[#F6F5F1]'
                  "
                  @click="toggleDay(day)"
                >
                  {{ day }}
                </button>
              </div>
            </section>

            <!-- c. Pilihan Radius Notifikasi -->
            <section aria-labelledby="section-radius" class="bg-white rounded-2xl border border-[#E5E2DC] p-4 space-y-3">
              <div class="flex items-center gap-2">
                <Compass class="w-4 h-4 text-[#0F5C54]" />
                <h3 id="section-radius" class="text-sm font-semibold text-[#1C1B18]">
                  3. Jarak Notifikasi Lowongan
                </h3>
              </div>

              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="km in RADIUS_OPTIONS"
                  :key="km"
                  type="button"
                  class="min-h-[46px] rounded-xl border font-semibold text-sm transition-colors"
                  :class="
                    draftRadius === km
                      ? 'bg-[#0F5C54] text-white border-[#0F5C54]'
                      : 'bg-white text-[#1C1B18] border-[#E5E2DC] hover:bg-[#F6F5F1]'
                  "
                  @click="draftRadius = km"
                >
                  {{ km }} km
                </button>
              </div>
              <p class="text-[11px] font-normal text-[#5C5850]">
                Anda tetap dapat menelusuri lowongan luar radius lewat fitur pencarian.
              </p>
            </section>
          </div>

          <!-- d. Tombol Simpan & Lewati -->
          <div class="px-4 pt-3.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-3.5 border-t border-[#E5E2DC] bg-white space-y-2 shrink-0">
            <button
              type="button"
              class="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
              @click="handleSave"
            >
              <BellRing class="w-4 h-4 shrink-0" />
              <span>Simpan & Aktifkan Notifikasi</span>
            </button>

            <button
              type="button"
              class="w-full min-h-[44px] px-3 py-2 rounded-xl text-[#5C5850] hover:bg-[#F6F5F1] font-medium text-xs underline underline-offset-2 transition-colors"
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
