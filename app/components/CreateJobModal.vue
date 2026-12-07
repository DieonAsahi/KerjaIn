<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  Check,
  Info,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-vue-next'
import {
  AGREEMENT_TERM_OPTIONS,
  AREA_PRESETS,
  SKILL_CATEGORIES,
  WAGE_UNIT_OPTIONS,
  calculateWageGuide,
  formatRupiah,
  type SkillCategory,
  type WageUnit,
} from '~/composables/useKerjaInState'

const router = useRouter()

const {
  currentUser,
  isCreateJobOpen,
  createJobPrefill,
  closeCreateJobModal,
  createJob,
} = useKerjaInState()

const title = ref('')
const category = ref<SkillCategory>('Angkut & Pindahan')
const description = ref('')
const selectedArea = ref(currentUser.value.areaLabel)
const exactAddress = ref('')
const workersNeeded = ref(1)
const workDateLabel = ref('Besok')
const workTimeLabel = ref('08.00 WIB')
const durationHours = ref(4)
const wageUnit = ref<WageUnit>('borongan')
const wagePerPerson = ref(55000)
const isNegotiable = ref(false)
const selectedTerms = ref<string[]>([
  'Minum disediakan',
  'Bayar tunai setelah selesai',
])
const formError = ref('')

const wageGuide = computed(() =>
  calculateWageGuide(category.value, durationHours.value, wageUnit.value),
)

const isWageBelowMinimum = computed(
  () => !Number.isFinite(wagePerPerson.value) || wagePerPerson.value < wageGuide.value.minLogicalWage,
)

watch([category, durationHours, wageUnit], () => {
  wagePerPerson.value = wageGuide.value.suggested
  formError.value = ''
})

watch(isCreateJobOpen, async (open) => {
  if (!open) return
  selectedArea.value = currentUser.value.areaLabel
  formError.value = ''

  const prefill = createJobPrefill.value
  if (prefill) {
    if (prefill.title) title.value = prefill.title
    if (prefill.category) category.value = prefill.category
    if (prefill.durationHours) durationHours.value = prefill.durationHours
    if (prefill.wageUnit) wageUnit.value = prefill.wageUnit
    if (typeof prefill.isNegotiable === 'boolean') isNegotiable.value = prefill.isNegotiable
    if (prefill.agreementTerms && prefill.agreementTerms.length > 0) {
      selectedTerms.value = [...prefill.agreementTerms]
    }
    await nextTick()
    if (prefill.wagePerPerson) {
      wagePerPerson.value = prefill.wagePerPerson
    }
    return
  }

  title.value = ''
  category.value = 'Angkut & Pindahan'
  description.value = ''
  exactAddress.value = ''
  workersNeeded.value = 1
  workDateLabel.value = 'Besok'
  workTimeLabel.value = '08.00 WIB'
  durationHours.value = 4
  wageUnit.value = 'borongan'
  isNegotiable.value = false
  selectedTerms.value = ['Minum disediakan', 'Bayar tunai setelah selesai']
  await nextTick()
  wagePerPerson.value = wageGuide.value.suggested
})

function toggleTerm(term: string) {
  if (selectedTerms.value.includes(term)) {
    selectedTerms.value = selectedTerms.value.filter(t => t !== term)
  } else {
    selectedTerms.value = [...selectedTerms.value, term]
  }
}

function handleSubmit() {
  if (!title.value.trim()) {
    formError.value = 'Judul pekerjaan wajib diisi.'
    return
  }
  if (!description.value.trim()) {
    formError.value = 'Ceritakan singkat pekerjaan yang perlu dibantu.'
    return
  }
  if (!exactAddress.value.trim()) {
    formError.value = 'Alamat lengkap / patokan rumah wajib diisi (tetap dirahasiakan sebelum kesepakatan terkunci).'
    return
  }
  if (isWageBelowMinimum.value) {
    formError.value = `Upah tidak wajar ditolak otomatis. Untuk kategori ${category.value} (${durationHours.value} jam), minimal upah wajar adalah ${formatRupiah(wageGuide.value.minLogicalWage)} ${wageGuide.value.unitSuffix}.`
    return
  }

  const preset =
    AREA_PRESETS.find(p => p.label === selectedArea.value) || AREA_PRESETS[0]!

  const created = createJob({
    title: title.value.trim(),
    category: category.value,
    description: description.value.trim(),
    publicAreaLabel: preset.label,
    exactAddress: exactAddress.value.trim(),
    coordinates: preset.coordinates,
    workersNeeded: workersNeeded.value,
    wagePerPerson: Number(wagePerPerson.value),
    wageUnit: wageUnit.value,
    isNegotiable: isNegotiable.value,
    durationHours: durationHours.value,
    workDateLabel: workDateLabel.value,
    workTimeLabel: workTimeLabel.value,
    agreementTerms: selectedTerms.value,
  })

  title.value = ''
  description.value = ''
  exactAddress.value = ''
  isNegotiable.value = false
  formError.value = ''

  router.push(`/jobs/${created.id}`)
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
        v-if="isCreateJobOpen"
        class="fixed inset-0 z-50 bg-[#111827]/40 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-job-title"
        @click.self="closeCreateJobModal"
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
                  id="create-job-title"
                  class="text-base font-semibold text-[#111827]"
                >
                  Tawarkan Kerja Harian
                </h2>
                <p class="text-xs text-[#6B7280] mt-0.5 leading-relaxed">
                  Isi kebutuhan kerja agar pekerja terdekat dapat melamar.
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F5F4F0] shrink-0"
                aria-label="Tutup form tawarkan kerja"
                @click="closeCreateJobModal"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Body Scrollable -->
          <form
            id="create-job-form"
            class="px-4 sm:px-6 py-4 overflow-y-auto space-y-4 bg-[#F5F4F0] flex-1"
            @submit.prevent="handleSubmit"
          >
            <div
              v-if="formError"
              role="alert"
              class="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700 leading-relaxed"
            >
              {{ formError }}
            </div>

            <!-- Info Pekerjaan -->
            <div class="bg-white rounded-xl border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
              <div>
                <label for="cj-title" class="block text-sm font-medium text-[#111827] mb-1.5">
                  Judul Pekerjaan
                </label>
                <input
                  id="cj-title"
                  v-model="title"
                  type="text"
                  placeholder="Contoh: Bantu Angkat Lemari & Bersih Teras"
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                >
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="cj-category" class="block text-sm font-medium text-[#111827] mb-1.5">
                    Kategori Bidang Kerja
                  </label>
                  <select
                    id="cj-category"
                    v-model="category"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                  >
                    <option
                      v-for="cat in SKILL_CATEGORIES"
                      :key="cat"
                      :value="cat"
                    >
                      {{ cat }}
                    </option>
                  </select>
                </div>

                <div>
                  <label class="block text-sm font-medium text-[#111827] mb-1.5">
                    Satuan Upah
                  </label>
                  <div class="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Pilih satuan upah">
                    <button
                      v-for="opt in WAGE_UNIT_OPTIONS"
                      :key="opt.value"
                      type="button"
                      role="radio"
                      :aria-checked="wageUnit === opt.value"
                      class="min-h-[44px] px-2 py-2 rounded-lg border text-xs font-medium transition-colors"
                      :class="
                        wageUnit === opt.value
                          ? 'bg-[#18181B] border-[#18181B] text-white'
                          : 'bg-white border-[#E4E4E7] text-[#111827] hover:bg-[#F5F4F0]'
                      "
                      @click="wageUnit = opt.value"
                    >
                      {{ opt.label }}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label for="cj-desc" class="block text-sm font-medium text-[#111827] mb-1.5">
                  Deskripsi Singkat Pekerjaan
                </label>
                <textarea
                  id="cj-desc"
                  v-model="description"
                  rows="3"
                  placeholder="Jelaskan tugas utama, perkiraan beban, dan apakah alat sudah tersedia..."
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                />
              </div>
            </div>

            <!-- Lokasi & Jadwal -->
            <div class="bg-white rounded-xl border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="cj-area" class="block text-sm font-medium text-[#111827] mb-1.5">
                    Area Umum (Publik)
                  </label>
                  <select
                    id="cj-area"
                    v-model="selectedArea"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                  >
                    <option
                      v-for="preset in AREA_PRESETS"
                      :key="preset.label"
                      :value="preset.label"
                    >
                      {{ preset.label }}
                    </option>
                  </select>
                </div>

                <div>
                  <label for="cj-workers" class="block text-sm font-medium text-[#111827] mb-1.5">
                    Kebutuhan Pekerja
                  </label>
                  <select
                    id="cj-workers"
                    v-model.number="workersNeeded"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                  >
                    <option :value="1">1 orang</option>
                    <option :value="2">2 orang</option>
                    <option :value="3">3 orang</option>
                    <option :value="4">4 orang</option>
                  </select>
                </div>
              </div>

              <div>
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label for="cj-address" class="block text-sm font-medium text-[#111827]">
                    Alamat Presisi / Patokan Rumah
                  </label>
                  <span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#18181B]">
                    <ShieldCheck class="w-3.5 h-3.5" />
                    Terkunci Hingga Deal
                  </span>
                </div>
                <input
                  id="cj-address"
                  v-model="exactAddress"
                  type="text"
                  placeholder="Contoh: Jl. Bantul Km 5, Gang Mawar No. 4 (Pagar Coklat)"
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                >
                <p class="text-xs text-[#6B7280] mt-1 leading-relaxed flex items-center gap-1">
                  <MapPin class="w-3.5 h-3.5 text-[#18181B] shrink-0" />
                  <span>Alamat lengkap hanya dibuka setelah kesepakatan kerja terkunci.</span>
                </p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="cj-date" class="block text-sm font-medium text-[#111827] mb-1.5">
                    Tanggal Mulai
                  </label>
                  <select
                    id="cj-date"
                    v-model="workDateLabel"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                  >
                    <option value="Hari ini">Hari ini</option>
                    <option value="Besok">Besok</option>
                    <option value="Lusa">Lusa</option>
                    <option value="Sabtu">Sabtu</option>
                    <option value="Minggu">Minggu</option>
                  </select>
                </div>

                <div>
                  <label for="cj-time" class="block text-sm font-medium text-[#111827] mb-1.5">
                    Jam Mulai
                  </label>
                  <select
                    id="cj-time"
                    v-model="workTimeLabel"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                  >
                    <option value="07.00 WIB">07.00 WIB</option>
                    <option value="07.30 WIB">07.30 WIB</option>
                    <option value="08.00 WIB">08.00 WIB</option>
                    <option value="09.00 WIB">09.00 WIB</option>
                    <option value="13.00 WIB">13.00 WIB</option>
                    <option value="15.30 WIB">15.30 WIB</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Upah, Estimasi Durasi & Perjanjian Kerja -->
            <div class="bg-white rounded-xl border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="cj-wage" class="block text-sm font-medium text-[#111827] mb-1.5">
                    Nominal Upah ({{ wageGuide.unitSuffix }})
                  </label>
                  <input
                    id="cj-wage"
                    v-model.number="wagePerPerson"
                    type="number"
                    inputmode="numeric"
                    min="1000"
                    step="5000"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border bg-white text-sm font-semibold tabular-nums focus:ring-2 focus:outline-none transition"
                    :class="
                      isWageBelowMinimum
                        ? 'border-red-300 text-red-700 focus:border-red-500 focus:ring-red-200'
                        : 'border-[#E4E4E7] text-[#18181B] focus:border-[#18181B] focus:ring-[#18181B]/15'
                    "
                  >
                  <p
                    class="text-xs mt-1 leading-relaxed"
                    :class="isWageBelowMinimum ? 'text-red-600 font-medium' : 'text-[#6B7280]'"
                  >
                    {{
                      isWageBelowMinimum
                        ? `Di bawah batas wajar minimal (${formatRupiah(wageGuide.minLogicalWage)} ${wageGuide.unitSuffix}).`
                        : `Minimal logis: ${formatRupiah(wageGuide.minLogicalWage)} ${wageGuide.unitSuffix}.`
                    }}
                  </p>
                </div>

                <div>
                  <label for="cj-duration" class="block text-sm font-medium text-[#111827] mb-1.5">
                    Estimasi Durasi Kerja
                  </label>
                  <select
                    id="cj-duration"
                    v-model.number="durationHours"
                    class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                  >
                    <option :value="2">2 Jam</option>
                    <option :value="3">3 Jam</option>
                    <option :value="4">4 Jam</option>
                    <option :value="6">6 Jam</option>
                    <option :value="7">7 Jam</option>
                    <option :value="8">8 Jam</option>
                  </select>
                  <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                    Durasi memengaruhi batas minimum upah wajar.
                  </p>
                </div>
              </div>

              <!-- Panduan Kisaran Upah Wajar -->
              <div class="rounded-lg bg-[#F5F4F0] border border-[#E4E4E7] p-3.5 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="text-xs font-semibold text-[#18181B]">
                      Kisaran Upah Wajar Indonesia
                    </span>
                    <div class="text-sm font-semibold text-[#111827] mt-0.5 tabular-nums">
                      {{ formatRupiah(wageGuide.minTotal) }} – {{ formatRupiah(wageGuide.maxTotal) }}
                      <span class="text-xs font-normal text-[#6B7280]">{{ wageGuide.unitSuffix }}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#E4E4E7] hover:border-[#18181B] text-[#18181B] text-xs font-medium shrink-0 transition-colors"
                    @click="wagePerPerson = wageGuide.suggested"
                  >
                    Pakai {{ formatRupiah(wageGuide.suggested) }}
                  </button>
                </div>
                <p class="text-xs text-[#6B7280] leading-relaxed flex items-start gap-1.5">
                  <Info class="w-3.5 h-3.5 text-[#18181B] shrink-0 mt-0.5" />
                  <span>{{ wageGuide.note }}</span>
                </p>
              </div>

              <!-- Checkbox Buka Diskusi Upah -->
              <label class="min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] flex items-center gap-3 cursor-pointer transition-colors">
                <input
                  v-model="isNegotiable"
                  type="checkbox"
                  class="w-4 h-4 rounded border-[#E4E4E7] text-[#18181B] focus:ring-[#18181B]"
                >
                <span class="text-sm font-medium text-[#111827]">
                  Buka diskusi upah di obrolan
                </span>
              </label>

              <!-- Poin Perjanjian Kerja -->
              <div>
                <span class="block text-sm font-medium text-[#111827] mb-1.5">
                  Poin Perjanjian Kerja
                </span>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="term in AGREEMENT_TERM_OPTIONS"
                    :key="term"
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    :class="
                      selectedTerms.includes(term)
                        ? 'bg-[#18181B] border-[#18181B] text-white'
                        : 'bg-white border-[#E4E4E7] text-[#111827] hover:bg-[#F5F4F0]'
                    "
                    @click="toggleTerm(term)"
                  >
                    <Check
                      v-if="selectedTerms.includes(term)"
                      class="w-3.5 h-3.5"
                      stroke-width="2.2"
                    />
                    <span>{{ term }}</span>
                  </button>
                </div>
                <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Pilih fasilitas dan cara pembayaran yang disepakati di awal.
                </p>
              </div>
            </div>
          </form>

          <!-- Footer Sticky -->
          <div class="px-4 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-[#E4E4E7] bg-white shrink-0">
            <button
              type="submit"
              form="create-job-form"
              class="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-[#0B4741] text-white font-medium text-sm transition-colors"
            >
              Tayangkan Lowongan Sekarang
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
