<script setup lang="ts">
import { ref } from 'vue'
import { Check, Upload } from 'lucide-vue-next'
import {
  AREA_PRESETS,
  DAY_NAMES,
  RADIUS_OPTIONS,
  SKILL_CATEGORIES,
  type AreaPreset,
  type DayName,
  type RadiusOption,
  type SkillCategory,
} from '~/composables/useKerjaInState'

const router = useRouter()
const {
  currentUser,
  workerPrefs,
  completeProfileOnboarding,
} = useKerjaInState()

const fullName = ref(currentUser.value.name || 'Budi Santoso')
const phoneWhatsapp = ref(currentUser.value.phone || '0812-2745-8810')
const selectedPreset = ref<AreaPreset>(
  AREA_PRESETS.find(p => p.label === currentUser.value.areaLabel) || AREA_PRESETS[0]!,
)
const exactAddress = ref(
  currentUser.value.exactAddress || 'Jl. Parangtritis Km 4.5, Gang Melati No. 12',
)

const isAllAround = ref(workerPrefs.value.isAllAround)
const selectedSkills = ref<SkillCategory[]>(
  workerPrefs.value.skills.length > 0
    ? [...workerPrefs.value.skills]
    : ['Angkut & Pindahan', 'Kebersihan & Potong Rumput'],
)
const everyDay = ref(workerPrefs.value.everyDay)
const availableDays = ref<DayName[]>([...workerPrefs.value.availableDays])
const workRadiusKm = ref<RadiusOption>(workerPrefs.value.workRadiusKm || 5)

const nikLast4 = ref('')
const ktpFileName = ref('')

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

function toggleEveryDay() {
  everyDay.value = !everyDay.value
  if (everyDay.value) {
    availableDays.value = [...DAY_NAMES]
  } else {
    availableDays.value = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
  }
}

function toggleDay(day: DayName) {
  if (availableDays.value.includes(day)) {
    if (availableDays.value.length === 1) return
    availableDays.value = availableDays.value.filter(d => d !== day)
    everyDay.value = false
  } else {
    availableDays.value = [...availableDays.value, day]
    everyDay.value = availableDays.value.length === DAY_NAMES.length
  }
}

function handleKtpFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    ktpFileName.value = file.name
  }
}

function handleSubmit() {
  completeProfileOnboarding({
    name: fullName.value.trim() || 'Budi Santoso',
    phone: phoneWhatsapp.value.trim() || '0812-2745-8810',
    areaLabel: selectedPreset.value.label,
    exactAddress: exactAddress.value.trim() || selectedPreset.value.label,
    coordinates: selectedPreset.value.coordinates,
    isAllAround: isAllAround.value,
    skills: selectedSkills.value,
    everyDay: everyDay.value,
    availableDays: availableDays.value,
    workRadiusKm: workRadiusKm.value,
    nikLast4: nikLast4.value,
  })
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen bg-[#F8F8F6]">
    <div class="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <!-- Header Sejajar Kontainer -->
      <header class="space-y-1.5">
        <div class="text-xs font-medium text-[#0F5C54]">
          KerjaIn • Pengaturan Profil Awal
        </div>
        <h1 class="text-lg sm:text-xl font-semibold tracking-tight text-[#111827]">
          Lengkapi Profil Anda
        </h1>
        <p class="text-sm font-normal text-[#6B7280] leading-relaxed">
          Cukup lengkapi 3 data wajib (Nama Lengkap, Nomor WhatsApp, serta Lokasi &amp; Keahlian) untuk langsung masuk ke Beranda.
        </p>
      </header>

      <!-- Satu Permukaan Putih dengan Pembatas Tipis -->
      <form
        class="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-gray-200 overflow-hidden"
        @submit.prevent="handleSubmit"
      >
        <!-- Bagian 1: Identitas & Kontak -->
        <section class="p-5 sm:p-6 space-y-4">
          <div>
            <h2 class="text-base font-semibold text-[#111827]">
              Identitas & Kontak
            </h2>
            <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
              Nomor WhatsApp dan alamat lengkap hanya dibuka setelah kesepakatan kerja disetujui.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="ob-name" class="block text-sm font-medium text-[#111827] mb-1.5">
                Nama Lengkap
              </label>
              <input
                id="ob-name"
                v-model="fullName"
                type="text"
                placeholder="Contoh: Budi Santoso"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
              >
            </div>

            <div>
              <label for="ob-phone" class="block text-sm font-medium text-[#111827] mb-1.5">
                Nomor WhatsApp
              </label>
              <input
                id="ob-phone"
                v-model="phoneWhatsapp"
                type="tel"
                inputmode="numeric"
                placeholder="0812-xxxx-xxxx"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
              >
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="ob-area" class="block text-sm font-medium text-[#111827] mb-1.5">
                Kelurahan / Kecamatan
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

            <div>
              <label for="ob-address" class="block text-sm font-medium text-[#111827] mb-1.5">
                Alamat / Patokan
              </label>
              <input
                id="ob-address"
                v-model="exactAddress"
                type="text"
                placeholder="Jl. Parangtritis Km 4.5, Gang Melati"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
              >
            </div>
          </div>
        </section>

        <!-- Bagian 2: Keahlian & Kesiapan Kerja -->
        <section class="p-5 sm:p-6 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 class="text-base font-semibold text-[#111827]">
                Keahlian & Kesiapan Kerja
              </h2>
              <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Pilih bidang pekerjaan, hari aktif, dan jarak notifikasi.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              :aria-checked="isAllAround"
              class="min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-2 shrink-0 transition-colors"
              :class="
                isAllAround
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'bg-[#F8F8F6] border-[#E5E7EB] text-[#111827] hover:bg-gray-100'
              "
              @click="toggleAllAround"
            >
              <span>Bisa Semua Pekerjaan</span>
              <Check v-if="isAllAround" class="w-4 h-4" />
            </button>
          </div>

          <!-- Chip Kategori -->
          <div class="flex flex-wrap gap-2">
            <button
              v-for="skill in SKILL_CATEGORIES"
              :key="skill"
              type="button"
              class="min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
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

          <!-- Hari Siap Kerja -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="block text-sm font-medium text-[#111827]">
                Hari Siap Kerja
              </span>
              <button
                type="button"
                class="min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors"
                :class="
                  everyDay
                    ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                    : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8F8F6]'
                "
                @click="toggleEveryDay"
              >
                {{ everyDay ? 'Setiap Hari ✓' : 'Pilih Setiap Hari' }}
              </button>
            </div>

            <div class="grid grid-cols-4 sm:grid-cols-7 gap-2">
              <button
                v-for="day in DAY_NAMES"
                :key="day"
                type="button"
                class="min-h-[44px] px-2 py-1.5 rounded-lg border text-xs font-medium text-center transition-colors"
                :class="
                  availableDays.includes(day)
                    ? 'bg-[#F0F7F6] border-[#0F5C54] text-[#0F5C54]'
                    : 'bg-white border-[#E5E7EB] text-[#6B7280] hover:bg-[#F8F8F6]'
                "
                @click="toggleDay(day)"
              >
                {{ day }}
              </button>
            </div>
          </div>

          <!-- Radius 1–10 km -->
          <div>
            <span class="block text-sm font-medium text-[#111827] mb-1.5">
              Radius Jarak Notifikasi
            </span>
            <div class="grid grid-cols-4 gap-2">
              <button
                v-for="km in RADIUS_OPTIONS"
                :key="km"
                type="button"
                class="min-h-[44px] rounded-lg border text-xs sm:text-sm font-medium transition-colors"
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
        </section>

        <!-- Bagian 3: Verifikasi KTP (Opsional) -->
        <section class="p-5 sm:p-6 space-y-4">
          <div>
            <h2 class="text-base font-semibold text-[#111827]">
              Verifikasi KTP
            </h2>
            <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
              (Opsional — bisa dilengkapi nanti sebelum mengunci kesepakatan)
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="ob-nik" class="block text-sm font-medium text-[#111827] mb-1.5">
                4 Digit Terakhir NIK
              </label>
              <input
                id="ob-nik"
                v-model="nikLast4"
                type="text"
                inputmode="numeric"
                maxlength="4"
                placeholder="Contoh: 8810"
                class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F5C54] focus:ring-2 focus:ring-[#0F5C54]/15 focus:outline-none transition"
              >
            </div>

            <div>
              <span class="block text-sm font-medium text-[#111827] mb-1.5">
                Unggah Foto KTP
              </span>
              <label class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-dashed border-[#E5E7EB] bg-[#F8F8F6] hover:bg-gray-100 text-xs font-medium text-[#111827] flex items-center justify-center gap-2 cursor-pointer transition-colors">
                <Upload class="w-4 h-4 text-[#6B7280] shrink-0" />
                <span class="truncate">{{ ktpFileName || 'Pilih berkas foto KTP' }}</span>
                <input type="file" accept="image/*" class="hidden" @change="handleKtpFile">
              </label>
            </div>
          </div>
        </section>

        <!-- Aksi Sejajar di Bawah -->
        <div class="p-5 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-6 bg-[#F8F8F6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <NuxtLink
            to="/login"
            class="min-h-[44px] px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#111827] text-xs sm:text-sm font-medium inline-flex items-center justify-center transition-colors"
          >
            Kembali ke Masuk
          </NuxtLink>

          <button
            type="submit"
            class="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0F5C54] hover:bg-[#0B4741] text-white text-sm font-medium inline-flex items-center justify-center transition-colors"
          >
            Simpan & Masuk Beranda
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
