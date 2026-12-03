<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  Check,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-vue-next'
import {
  AGREEMENT_TERM_OPTIONS,
  AREA_PRESETS,
  SKILL_CATEGORIES,
  calculateWageGuide,
  formatRupiah,
  type SkillCategory,
} from '~/composables/useKerjaInState'

const router = useRouter()

const {
  currentUser,
  isCreateJobOpen,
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
const wagePerPerson = ref(130000)
const selectedTerms = ref<string[]>([
  'Minum disediakan',
  'Bayar tunai setelah selesai',
])
const formError = ref('')

const wageGuide = computed(() =>
  calculateWageGuide(category.value, durationHours.value),
)

watch([category, durationHours], () => {
  wagePerPerson.value = wageGuide.value.suggested
})

watch(isCreateJobOpen, (open) => {
  if (open) {
    selectedArea.value = currentUser.value.areaLabel
    formError.value = ''
    wagePerPerson.value = wageGuide.value.suggested
  }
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
  if (wagePerPerson.value < 25000) {
    formError.value = 'Nominal upah minimal Rp25.000 per orang.'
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
    wagePerPerson: wagePerPerson.value,
    durationHours: durationHours.value,
    workDateLabel: workDateLabel.value,
    workTimeLabel: workTimeLabel.value,
    agreementTerms: selectedTerms.value,
  })

  title.value = ''
  description.value = ''
  exactAddress.value = ''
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
        class="fixed inset-0 z-50 bg-[#1C1B18]/50 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-job-title"
        @click.self="closeCreateJobModal"
      >
        <div
          class="w-full md:max-w-xl max-h-[92vh] bg-white rounded-t-2xl md:rounded-2xl md:my-auto border border-[#E5E2DC] flex flex-col overflow-hidden"
        >
          <!-- Header -->
          <div class="px-4 pt-3 pb-3 border-b border-[#E5E2DC] bg-white shrink-0">
            <div class="w-10 h-1 rounded-full bg-[#D6D1C7] mx-auto mb-2.5 md:hidden" />
            <div class="flex items-start justify-between gap-2">
              <div>
                <h2
                  id="create-job-title"
                  class="text-base font-semibold text-[#1C1B18]"
                >
                  Tawarkan Kerja Harian
                </h2>
                <p class="text-xs font-normal text-[#5C5850] mt-0.5">
                  Isi kebutuhan kerja agar pekerja terdekat dapat melamar.
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#5C5850] hover:bg-[#F6F5F1]"
                aria-label="Tutup form tawarkan kerja"
                @click="closeCreateJobModal"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Form Isi Lowongan -->
          <form
            class="px-4 py-4 space-y-5 overflow-y-auto bg-[#F6F5F1]"
            @submit.prevent="handleSubmit"
          >
            <div
              v-if="formError"
              class="rounded-xl bg-[#FDF3EE] border border-[#F0BEA7] px-3.5 py-2.5 text-xs font-medium text-[#C85A32]"
            >
              {{ formError }}
            </div>

            <!-- Info Pekerjaan -->
            <div class="bg-white rounded-2xl border border-[#E5E2DC] p-4 space-y-4">
              <div>
                <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                  Judul Pekerjaan
                </label>
                <input
                  v-model="title"
                  type="text"
                  placeholder="Contoh: Bantu Angkat Lemari & Bersih Teras"
                  class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
                >
              </div>

              <div>
                <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                  Kategori Keahlian
                </label>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    v-for="cat in SKILL_CATEGORIES"
                    :key="cat"
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors"
                    :class="
                      category === cat
                        ? 'bg-[#EDF5F4] border-[#0F5C54] text-[#0F5C54]'
                        : 'bg-white border-[#E5E2DC] text-[#1C1B18] hover:bg-[#F6F5F1]'
                    "
                    @click="category = cat"
                  >
                    {{ cat }}
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                  Deskripsi Singkat Pekerjaan
                </label>
                <textarea
                  v-model="description"
                  rows="3"
                  placeholder="Jelaskan tugas utama, perkiraan beban, dan apakah alat sudah tersedia..."
                  class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
                />
              </div>
            </div>

            <!-- Lokasi & Jadwal -->
            <div class="bg-white rounded-2xl border border-[#E5E2DC] p-4 space-y-4">
              <div>
                <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                  Area Umum (Ditampilkan ke Publik)
                </label>
                <select
                  v-model="selectedArea"
                  class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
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
                <div class="flex items-center justify-between mb-1.5">
                  <label class="text-xs font-medium text-[#1C1B18]">
                    Alamat Presisi / Patokan Rumah
                  </label>
                  <span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5C54]">
                    <ShieldCheck class="w-3.5 h-3.5" />
                    Aman & Terkunci
                  </span>
                </div>
                <input
                  v-model="exactAddress"
                  type="text"
                  placeholder="Contoh: Jl. Bantul Km 5, Gang Mawar No. 4 (Pagar Coklat)"
                  class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-sm font-normal text-[#1C1B18]"
                >
                <p class="text-[11px] font-normal text-[#5C5850] mt-1 flex items-center gap-1">
                  <MapPin class="w-3.5 h-3.5 text-[#0F5C54] shrink-0" />
                  Alamat lengkap hanya dibuka setelah Anda menekan Kunci Kesepakatan.
                </p>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Tanggal
                  </label>
                  <select
                    v-model="workDateLabel"
                    class="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-white border border-[#E5E2DC] text-xs font-medium text-[#1C1B18]"
                  >
                    <option value="Hari ini">Hari ini</option>
                    <option value="Besok">Besok</option>
                    <option value="Lusa">Lusa</option>
                    <option value="Sabtu">Sabtu</option>
                    <option value="Minggu">Minggu</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Jam Mulai
                  </label>
                  <select
                    v-model="workTimeLabel"
                    class="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-white border border-[#E5E2DC] text-xs font-medium text-[#1C1B18]"
                  >
                    <option value="07.30 WIB">07.30 WIB</option>
                    <option value="08.00 WIB">08.00 WIB</option>
                    <option value="09.00 WIB">09.00 WIB</option>
                    <option value="13.00 WIB">13.00 WIB</option>
                    <option value="15.30 WIB">15.30 WIB</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Pekerja
                  </label>
                  <select
                    v-model.number="workersNeeded"
                    class="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-white border border-[#E5E2DC] text-xs font-medium text-[#1C1B18]"
                  >
                    <option :value="1">1 orang</option>
                    <option :value="2">2 orang</option>
                    <option :value="3">3 orang</option>
                    <option :value="4">4 orang</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Durasi, Panduan Upah Wajar & Poin Perjanjian Kerja -->
            <div class="bg-white rounded-2xl border border-[#E5E2DC] p-4 space-y-4">
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="text-xs font-medium text-[#1C1B18]">
                    Estimasi Durasi Kerja
                  </label>
                  <span class="text-xs font-semibold text-[#0F5C54]">
                    {{ durationHours }} Jam
                  </span>
                </div>
                <div class="grid grid-cols-5 gap-1.5">
                  <button
                    v-for="hrs in [2, 3, 4, 6, 8]"
                    :key="hrs"
                    type="button"
                    class="min-h-[44px] rounded-xl border text-xs font-medium transition-colors"
                    :class="
                      durationHours === hrs
                        ? 'bg-[#0F5C54] border-[#0F5C54] text-white'
                        : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
                    "
                    @click="durationHours = hrs"
                  >
                    {{ hrs }} Jam
                  </button>
                </div>
              </div>

              <!-- Panduan Kisaran Upah Wajar Otomatis -->
              <div class="rounded-xl bg-[#EDF5F4] border border-[#AED4CE] p-3.5 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5C54]">
                    <Sparkles class="w-4 h-4 shrink-0" />
                    Panduan Kisaran Upah Wajar
                  </span>
                  <button
                    type="button"
                    class="min-h-[44px] px-3 py-1.5 rounded-xl bg-white border border-[#0F5C54] text-[#0F5C54] text-[11px] font-medium shrink-0"
                    @click="wagePerPerson = wageGuide.suggested"
                  >
                    Pakai {{ formatRupiah(wageGuide.suggested) }}
                  </button>
                </div>
                <div class="text-sm font-semibold text-[#1C1B18]">
                  {{ formatRupiah(wageGuide.minTotal) }} – {{ formatRupiah(wageGuide.maxTotal) }}
                  <span class="text-xs font-normal text-[#5C5850]">/ orang</span>
                </div>
                <p class="text-[11px] font-normal text-[#5C5850] flex items-start gap-1">
                  <Info class="w-3.5 h-3.5 text-[#0F5C54] shrink-0 mt-0.5" />
                  <span>{{ wageGuide.note }}</span>
                </p>
              </div>

              <div>
                <label class="block text-xs font-medium text-[#1C1B18] mb-1.5">
                  Upah Bersih per Orang (Rupiah)
                </label>
                <input
                  v-model.number="wagePerPerson"
                  type="number"
                  inputmode="numeric"
                  min="25000"
                  step="5000"
                  class="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E2DC] focus:border-[#0F5C54] focus:outline-none text-base font-semibold text-[#C85A32]"
                >
              </div>

              <!-- Poin Perjanjian Kerja -->
              <div>
                <label class="block text-xs font-medium text-[#1C1B18] mb-2">
                  Poin Perjanjian Kerja (Pilih yang Berlaku)
                </label>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="term in AGREEMENT_TERM_OPTIONS"
                    :key="term"
                    type="button"
                    class="min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    :class="
                      selectedTerms.includes(term)
                        ? 'bg-[#FDF3EE] border-[#C85A32] text-[#C85A32]'
                        : 'bg-white border-[#E5E2DC] text-[#1C1B18]'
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
              </div>
            </div>

            <div class="pt-1 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-1">
              <button
                type="submit"
                class="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0F5C54] hover:bg-[#0B4741] text-white font-medium text-sm transition-colors"
              >
                Tayangkan Lowongan Sekarang
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
