<script setup lang="ts">
import { ref } from 'vue'
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Compass,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Wrench,
} from 'lucide-vue-next'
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

definePageMeta({
  middleware: 'auth',
})

const router = useRouter()
const {
  currentUser,
  workerPrefs,
  isDemoMode,
  completeProfileOnboarding,
} = useKerjaInState()

const fullName = ref(currentUser.value.name || '')
const phoneWhatsapp = ref(currentUser.value.phone || '')
const selectedPreset = ref<AreaPreset>(
  AREA_PRESETS.find(p => p.label === currentUser.value.areaLabel) || AREA_PRESETS[0]!,
)
const exactAddress = ref(currentUser.value.exactAddress || '')

const isAllAround = ref(workerPrefs.value.isAllAround)
const selectedSkills = ref<SkillCategory[]>([...workerPrefs.value.skills])
const everyDay = ref(workerPrefs.value.everyDay)
const availableDays = ref<DayName[]>([...workerPrefs.value.availableDays])
const workRadiusKm = ref<RadiusOption>(workerPrefs.value.workRadiusKm || 5)

const nikLast4 = ref('')
const ktpFileName = ref('')
const formError = ref('')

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

function fillDemoIdentity() {
  fullName.value = 'Budi Santoso'
  phoneWhatsapp.value = '0812-2745-8810'
  selectedPreset.value = AREA_PRESETS[0]!
  exactAddress.value =
    'Jl. Parangtritis Km 4.5, Gang Melati No. 12, Panggungharjo, Sewon, Bantul'
  isAllAround.value = false
  selectedSkills.value = ['Angkut & Pindahan', 'Kebersihan']
  everyDay.value = true
  availableDays.value = [...DAY_NAMES]
  workRadiusKm.value = 5
  nikLast4.value = '8810'
  formError.value = ''
}

function handleSubmit() {
  if (fullName.value.trim().length < 3) {
    formError.value = 'Nama lengkap wajib diisi minimal 3 karakter.'
    return
  }

  const digitsOnly = phoneWhatsapp.value.replace(/\D/g, '')
  if (digitsOnly.length < 9) {
    formError.value = 'Masukkan nomor WhatsApp aktif yang valid (minimal 9 digit).'
    return
  }

  if (exactAddress.value.trim().length < 5) {
    formError.value = 'Alamat acuan / patokan rumah wajib diisi (minimal 5 karakter).'
    return
  }

  if (!isAllAround.value && selectedSkills.value.length === 0) {
    formError.value =
      'Pilih minimal 1 keahlian atau aktifkan "Bisa Semua Pekerjaan".'
    return
  }

  formError.value = ''
  completeProfileOnboarding({
    name: fullName.value,
    phone: phoneWhatsapp.value,
    areaLabel: selectedPreset.value.label,
    exactAddress: exactAddress.value,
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
  <div class="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
    <!-- Header Wizard Wajib -->
    <header class="rounded-2xl bg-white border border-[#E5E2DC] p-5 sm:p-6 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF3EE] border border-[#F0BEA7] text-[#C85A32] text-xs font-medium">
          Langkah Wajib Sebelum Masuk Beranda
        </span>

        <button
          v-if="isDemoMode"
          type="button"
          class="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#0F5C54] bg-[#EDF5F4] text-[#0F5C54] text-xs font-medium hover:bg-[#D4E9E6]"
          @click="fillDemoIdentity"
        >
          Isi Cepat Contoh Identitas
        </button>
      </div>

      <div>
        <h1 class="text-xl sm:text-2xl font-semibold text-[#1C1B18]">
          Lengkapi Identitas & Preferensi Kerja Anda
        </h1>
        <p class="text-xs sm:text-sm font-normal text-[#5C5850] mt-1 leading-relaxed">
          Akun {{ currentUser.email }} sudah masuk. Lengkapi data wajib di bawah ini agar Anda dapat melamar pekerjaan maupun menawarkan lowongan dengan aman.
        </p>
      </div>
    </header>

    <div
      v-if="formError"
      role="alert"
      class="rounded-2xl bg-[#FDF3EE] border border-[#F0BEA7] px-4 py-3 text-xs sm:text-sm font-medium text-[#C85A32]"
    >
      {{ formError }}
    </div>

    <form class="space-y-5" @submit.prevent="handleSubmit">
      <!-- Bagian 1: Identitas Dasar -->
      <section class="rounded-2xl bg-white border border-[#E5E2DC] p-5 space-y-4">
        <div class="flex items-center gap-2">
          <User class="w-4 h-4 text-[#0F5C54]" />
          <h2 class="text-sm sm:text-base font-semibold text-[#1C1B18]">
            1. Identitas & Kontak WhatsApp (Wajib)
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Nama Lengkap (Sesuai KTP)
            </label>
            <input
              v-model="fullName"
              type="text"
              placeholder="Contoh: Budi Santoso"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
            >
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Nomor WhatsApp Aktif
            </label>
            <div class="relative">
              <Phone class="w-4 h-4 text-[#5C5850] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                v-model="phoneWhatsapp"
                type="tel"
                inputmode="tel"
                placeholder="0812-xxxx-xxxx"
                class="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
              >
            </div>
            <p class="text-[11px] font-normal text-[#5C5850] mt-1">
              Nomor WhatsApp dirahasiakan dan hanya terbuka saat kesepakatan kerja terkunci.
            </p>
          </div>
        </div>
      </section>

      <!-- Bagian 2: Lokasi Acuan -->
      <section class="rounded-2xl bg-white border border-[#E5E2DC] p-5 space-y-4">
        <div class="flex items-center gap-2">
          <MapPin class="w-4 h-4 text-[#0F5C54]" />
          <h2 class="text-sm sm:text-base font-semibold text-[#1C1B18]">
            2. Alamat Acuan & Titik Kelurahan (Wajib)
          </h2>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#1C1B18] mb-2">
            Pilih Kelurahan / Kecamatan Acuan
          </label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              v-for="preset in AREA_PRESETS"
              :key="preset.label"
              type="button"
              class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors"
              :class="
                selectedPreset.label === preset.label
                  ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                  : 'bg-white border-[#E5E2DC] text-[#1C1B18] hover:bg-[#F6F5F1]'
              "
              @click="selectedPreset = preset"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
            Alamat Lengkap / Patokan Rumah (Privat)
          </label>
          <textarea
            v-model="exactAddress"
            rows="2"
            placeholder="Contoh: Jl. Parangtritis Km 4.5, Gang Melati No. 12, Sewon, Bantul"
            class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
          />
        </div>
      </section>

      <!-- Bagian 3: Keahlian, Hari Siap & Radius -->
      <section class="rounded-2xl bg-white border border-[#E5E2DC] p-5 space-y-4">
        <div class="flex items-center gap-2">
          <Wrench class="w-4 h-4 text-[#0F5C54]" />
          <h2 class="text-sm sm:text-base font-semibold text-[#1C1B18]">
            3. Pilihan Keahlian, Hari Kerja & Radius (Wajib)
          </h2>
        </div>

        <!-- Toggle Bisa Semua Pekerjaan -->
        <button
          type="button"
          class="w-full min-h-[48px] px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors"
          :class="
            isAllAround
              ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
              : 'bg-[#EDF5F4] border-[#AED4CE] text-[#1C1B18] hover:bg-[#D4E9E6]'
          "
          @click="toggleAllAround"
        >
          <div class="flex items-center gap-2.5">
            <Sparkles
              class="w-5 h-5 shrink-0"
              :class="isAllAround ? 'text-[#F0BEA7]' : 'text-[#0F5C54]'"
            />
            <div>
              <div class="text-sm font-semibold">
                Bisa Semua Pekerjaan
              </div>
              <div
                class="text-xs font-normal"
                :class="isAllAround ? 'text-[#D4E9E6]' : 'text-[#5C5850]'"
              >
                Aktifkan jika Anda siap mengerjakan semua kategori pekerjaan harian
              </div>
            </div>
          </div>
          <span
            class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border"
            :class="
              isAllAround
                ? 'bg-white text-[#0F5C54] border-white'
                : 'bg-white border-[#0F5C54] text-transparent'
            "
          >
            <Check class="w-4 h-4" stroke-width="2.5" />
          </span>
        </button>

        <!-- Kategori Keahlian -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button
            v-for="skill in SKILL_CATEGORIES"
            :key="skill"
            type="button"
            class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-1.5 transition-colors"
            :class="
              isAllAround || selectedSkills.includes(skill)
                ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                : 'bg-white border-[#E5E2DC] text-[#1C1B18] hover:bg-[#F6F5F1]'
            "
            @click="toggleSkill(skill)"
          >
            <span>{{ skill }}</span>
            <span
              class="w-4 h-4 rounded flex items-center justify-center shrink-0 border"
              :class="
                isAllAround || selectedSkills.includes(skill)
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'border-[#C5C0B6] bg-white'
              "
            >
              <Check
                v-if="isAllAround || selectedSkills.includes(skill)"
                class="w-3 h-3"
                stroke-width="2.5"
              />
            </span>
          </button>
        </div>

        <!-- Hari Siap Kerja -->
        <div class="space-y-2.5 pt-2 border-t border-dashed border-[#E5E2DC]">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-[#1C1B18] inline-flex items-center gap-1.5">
              <CalendarDays class="w-4 h-4 text-[#0F5C54]" />
              Hari Siap Kerja
            </span>
            <button
              type="button"
              class="min-h-[44px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors"
              :class="
                everyDay
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'bg-white border-[#0F5C54] text-[#0F5C54]'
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
              class="min-h-[44px] px-2 py-1.5 rounded-xl border text-xs font-medium text-center transition-colors"
              :class="
                availableDays.includes(day)
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
              "
              @click="toggleDay(day)"
            >
              {{ day }}
            </button>
          </div>
        </div>

        <!-- Radius Notifikasi -->
        <div class="space-y-2 pt-2 border-t border-dashed border-[#E5E2DC]">
          <span class="text-xs font-medium text-[#1C1B18] inline-flex items-center gap-1.5">
            <Compass class="w-4 h-4 text-[#0F5C54]" />
            Radius Notifikasi Lowongan Terdekat
          </span>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="km in RADIUS_OPTIONS"
              :key="km"
              type="button"
              class="min-h-[46px] rounded-xl border font-semibold text-sm transition-colors"
              :class="
                workRadiusKm === km
                  ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                  : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
              "
              @click="workRadiusKm = km"
            >
              {{ km }} km
            </button>
          </div>
        </div>
      </section>

      <!-- Bagian 4: Opsi Verifikasi KTP (Opsional) -->
      <section class="rounded-2xl bg-white border border-[#E5E2DC] p-5 space-y-3">
        <div class="flex items-center gap-2">
          <ShieldCheck class="w-4 h-4 text-[#0F5C54]" />
          <h2 class="text-sm sm:text-base font-semibold text-[#1C1B18]">
            4. Verifikasi KTP (Opsional — Dapat Dilengkapi Nanti)
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              4 Digit Terakhir NIK KTP
            </label>
            <input
              v-model="nikLast4"
              type="text"
              inputmode="numeric"
              maxlength="4"
              placeholder="Contoh: 8810"
              class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] text-sm font-normal text-[#1C1B18]"
            >
          </div>

          <div>
            <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
              Foto KTP (Simulasi)
            </label>
            <label class="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-dashed border-[#0F5C54] bg-[#F6F5F1] text-xs font-medium text-[#0F5C54] flex items-center justify-center gap-2 cursor-pointer">
              <Upload class="w-4 h-4 shrink-0" />
              <span class="truncate">{{ ktpFileName || 'Pilih Foto KTP' }}</span>
              <input type="file" accept="image/*" class="hidden" @change="handleKtpFile">
            </label>
          </div>
        </div>
      </section>

      <div class="pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <button
          type="submit"
          class="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <CheckCircle2 class="w-5 h-5" />
          <span>Simpan Identitas & Masuk ke Beranda</span>
        </button>
      </div>
    </form>
  </div>
</template>
