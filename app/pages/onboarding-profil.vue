<script setup lang="ts">
import { ref } from 'vue'
import { Check, MapPin } from 'lucide-vue-next'
import {
  AREA_PRESETS,
  DAY_NAMES,
  SKILL_CATEGORIES,
  type AreaPreset,
  type RadiusOption,
  type SkillCategory,
} from '~/composables/useKerjaInState'

const router = useRouter()
const {
  currentUser,
  workerPrefs,
  completeProfileOnboarding,
} = useKerjaInState()

const step = ref<1 | 2>(1)
const stepError = ref('')

const fullName = ref(currentUser.value.name || '')
const phoneWhatsapp = ref(currentUser.value.phone || '')
const selectedPreset = ref<AreaPreset>(
  AREA_PRESETS.find(p => p.label === currentUser.value.areaLabel) || AREA_PRESETS[0]!,
)

const isAllAround = ref(workerPrefs.value.isAllAround)
const selectedSkills = ref<SkillCategory[]>(
  workerPrefs.value.skills.length > 0
    ? [...workerPrefs.value.skills]
    : ['Angkut & Pindahan', 'Kebersihan & Potong Rumput'],
)
const ONBOARDING_RADIUS_OPTIONS: RadiusOption[] = [2, 5, 10]
const workRadiusKm = ref<RadiusOption>(
  ONBOARDING_RADIUS_OPTIONS.includes(workerPrefs.value.workRadiusKm)
    ? workerPrefs.value.workRadiusKm
    : 5,
)

function goToStep2() {
  if (fullName.value.trim().length < 2) {
    stepError.value = 'Nama lengkap wajib diisi.'
    return
  }
  if (phoneWhatsapp.value.replace(/\D/g, '').length < 8) {
    stepError.value = 'Nomor WhatsApp aktif wajib diisi (minimal 8 digit).'
    return
  }
  stepError.value = ''
  step.value = 2
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function backToStep1() {
  step.value = 1
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function toggleAllAround() {
  isAllAround.value = !isAllAround.value
  if (isAllAround.value) {
    selectedSkills.value = [...SKILL_CATEGORIES]
  }
}

function toggleSkill(skill: SkillCategory) {
  if (isAllAround.value) {
    isAllAround.value = false
    selectedSkills.value = [skill]
    return
  }

  if (selectedSkills.value.includes(skill)) {
    selectedSkills.value = selectedSkills.value.filter(s => s !== skill)
  } else {
    selectedSkills.value = [...selectedSkills.value, skill]
    if (selectedSkills.value.length === SKILL_CATEGORIES.length) {
      isAllAround.value = true
    }
  }
}

function handleSubmit() {
  const finalSkills = isAllAround.value
    ? [...SKILL_CATEGORIES]
    : selectedSkills.value.length > 0
      ? selectedSkills.value
      : (['Tenaga Serabutan Umum'] as SkillCategory[])

  completeProfileOnboarding({
    name: fullName.value.trim() || 'Budi Santoso',
    phone: phoneWhatsapp.value.trim() || '0812-2745-8810',
    areaLabel: selectedPreset.value.label,
    exactAddress: currentUser.value.exactAddress || selectedPreset.value.label,
    coordinates: selectedPreset.value.coordinates,
    isAllAround: isAllAround.value,
    skills: finalSkills,
    everyDay: true,
    availableDays: [...DAY_NAMES],
    workRadiusKm: workRadiusKm.value,
  })
  router.push('/beranda')
}
</script>

<template>
  <div class="min-h-[100dvh] bg-[#F8F8F6] py-6 px-4 sm:px-6 flex items-center justify-center">
    <div class="w-full max-w-xl bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-8 space-y-5">
      <!-- Header & Progress 2 Langkah -->
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="inline-flex items-center gap-2">
            <div class="w-7 h-7 rounded-lg bg-[#0F5C54] flex items-center justify-center shrink-0">
              <MapPin class="w-3.5 h-3.5 text-white" stroke-width="2" />
            </div>
            <span class="text-sm font-semibold tracking-tight text-[#0F5C54]">
              KerjaIn
            </span>
          </div>
          <span class="text-xs font-medium text-[#6B7280] tabular-nums">
            Langkah {{ step }} dari 2
          </span>
        </div>

        <div class="grid grid-cols-2 gap-1.5" role="progressbar" :aria-valuenow="step" aria-valuemin="1" aria-valuemax="2">
          <div class="h-1 rounded-full bg-[#0F5C54]" />
          <div
            class="h-1 rounded-full transition-colors duration-200"
            :class="step === 2 ? 'bg-[#0F5C54]' : 'bg-[#E5E7EB]'"
          />
        </div>
      </div>

      <div
        v-if="stepError"
        role="alert"
        class="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
      >
        {{ stepError }}
      </div>

      <!-- LANGKAH 1: DATA SINGKAT ANDA -->
      <form
        v-if="step === 1"
        class="space-y-4"
        @submit.prevent="goToStep2"
      >
        <div class="space-y-1">
          <h1 class="text-lg sm:text-xl font-semibold tracking-tight text-[#111827]">
            Kenalan Singkat Dulu
          </h1>
          <p class="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
            Isi nama dan nomor WhatsApp aktif agar pemberi kerja mudah menghubungi Anda setelah kesepakatan terkunci.
          </p>
        </div>

        <div>
          <label for="ob-name" class="block text-sm font-medium text-[#111827] mb-1.5">
            Nama Lengkap
          </label>
          <input
            id="ob-name"
            v-model="fullName"
            type="text"
            autocomplete="name"
            placeholder="Contoh: Budi Santoso"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
          >
        </div>

        <div>
          <label for="ob-phone" class="block text-sm font-medium text-[#111827] mb-1.5">
            Nomor WhatsApp Aktif
          </label>
          <input
            id="ob-phone"
            v-model="phoneWhatsapp"
            type="tel"
            inputmode="numeric"
            autocomplete="tel"
            placeholder="0812xxxxxxxx"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition tabular-nums"
          >
          <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
            Nomor WhatsApp dirahasiakan dan hanya dibuka setelah kesepakatan kerja disetujui.
          </p>
        </div>

        <button
          type="submit"
          class="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-sm font-medium transition-colors"
        >
          Lanjut Pilih Pekerjaan
        </button>
      </form>

      <!-- LANGKAH 2: MAU KERJA APA HARI INI? -->
      <form
        v-else
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <div class="space-y-1">
          <h1 class="text-lg sm:text-xl font-semibold tracking-tight text-[#111827]">
            Mau kerja apa hari ini?
          </h1>
          <p class="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
            Pilih kelurahan, bidang pekerjaan, dan jarak terdekat untuk langsung melihat lowongan yang cocok.
          </p>
        </div>

        <div>
          <label for="ob-area" class="block text-sm font-medium text-[#111827] mb-1.5">
            Lokasi / Kelurahan Anda
          </label>
          <select
            id="ob-area"
            v-model="selectedPreset"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
          >
            <option
              v-for="preset in AREA_PRESETS"
              :key="preset.label"
              :value="preset"
            >
              {{ preset.label }}
            </option>
          </select>
        </div>

        <div class="space-y-2.5">
          <span class="block text-sm font-medium text-[#111827]">
            Pilih Bidang Pekerjaan
          </span>

          <!-- Opsi Menonjol: Bisa Semua Pekerjaan -->
          <button
            type="button"
            role="switch"
            :aria-checked="isAllAround"
            class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors"
            :class="
              isAllAround
                ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                : 'bg-[#F8F8F6] border-[#E5E7EB] text-[#111827] hover:bg-gray-100'
            "
            @click="toggleAllAround"
          >
            <div>
              <div class="text-sm font-medium leading-tight">
                Bisa Semua Pekerjaan
              </div>
              <div
                class="text-xs mt-0.5"
                :class="isAllAround ? 'text-white/80' : 'text-[#6B7280]'"
              >
                Tampilkan seluruh 12 kategori pekerjaan harian
              </div>
            </div>
            <Check v-if="isAllAround" class="w-4 h-4 shrink-0" />
          </button>

          <!-- 12 Kategori -->
          <div class="flex flex-wrap gap-2">
            <button
              v-for="skill in SKILL_CATEGORIES"
              :key="skill"
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              :class="
                isAllAround || selectedSkills.includes(skill)
                  ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
                  : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
              "
              @click="toggleSkill(skill)"
            >
              <Check
                v-if="isAllAround || selectedSkills.includes(skill)"
                class="w-3.5 h-3.5 shrink-0"
              />
              <span>{{ skill }}</span>
            </button>
          </div>
        </div>

        <div>
          <span class="block text-sm font-medium text-[#111827] mb-1.5">
            Jangkauan Radius Kerja
          </span>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="km in ONBOARDING_RADIUS_OPTIONS"
              :key="km"
              type="button"
              class="min-h-[44px] rounded-lg border text-xs sm:text-sm font-medium transition-colors tabular-nums"
              :class="
                workRadiusKm === km
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
              "
              @click="workRadiusKm = km"
            >
              {{ km }} km
            </button>
          </div>
        </div>

        <p class="text-xs text-[#6B7280] leading-relaxed">
          Verifikasi KTP bersifat opsional dan dapat dilengkapi nanti di menu Profil sebelum mengunci kesepakatan.
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            class="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-sm font-medium text-[#111827] transition-colors"
            @click="backToStep1"
          >
            Kembali
          </button>
          <button
            type="submit"
            class="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-sm font-medium transition-colors"
          >
            Cari Kerja Sekarang
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
