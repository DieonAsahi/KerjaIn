<script setup lang="ts">
import { ref, watch } from 'vue'
import { AlertTriangle, X } from 'lucide-vue-next'
import {
  JOB_REPORT_REASON_OPTIONS,
  type JobPosting,
} from '~/composables/useKerjaInState'

const props = defineProps<{
  job: JobPosting | null
}>()

const emit = defineEmits<{
  close: []
}>()

const { reportJobListing } = useKerjaInState()

const reason = ref(JOB_REPORT_REASON_OPTIONS[0]!)
const note = ref('')
const errorMsg = ref('')

watch(
  () => props.job,
  (val) => {
    if (val) {
      reason.value = JOB_REPORT_REASON_OPTIONS[0]!
      note.value = ''
      errorMsg.value = ''
    }
  },
)

function handleSubmit() {
  if (!props.job) return
  if (note.value.trim().length < 6) {
    errorMsg.value = 'Tuliskan catatan singkat minimal 6 karakter agar tim Admin dapat menindaklanjuti.'
    return
  }
  reportJobListing(props.job.id, reason.value, note.value)
  emit('close')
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
        v-if="job"
        class="fixed inset-0 z-50 bg-[#111827]/40 flex items-end md:items-center justify-center md:p-4 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-job-title"
        @click.self="emit('close')"
      >
        <div
          class="w-full max-h-[92dvh] md:max-w-2xl md:rounded-2xl md:max-h-[88vh] bg-white rounded-t-2xl border border-[#E4E4E7] flex flex-col overflow-hidden"
        >
          <!-- Header Sticky -->
          <div class="px-4 sm:px-6 py-3.5 border-b border-[#E4E4E7] bg-white shrink-0">
            <div class="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-2 md:hidden" />
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h2
                  id="report-job-title"
                  class="text-base font-semibold text-[#111827] flex items-center gap-1.5"
                >
                  <AlertTriangle class="w-4 h-4 text-red-600 shrink-0" />
                  <span>Laporkan Lowongan Tidak Wajar</span>
                </h2>
                <p class="text-xs text-[#6B7280] mt-0.5 truncate leading-relaxed">
                  {{ job.title }} • {{ job.employerName }}
                </p>
              </div>
              <button
                type="button"
                class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F5F4F0] shrink-0"
                aria-label="Tutup modal laporan"
                @click="emit('close')"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Body Scrollable -->
          <form
            id="report-job-form"
            class="px-4 sm:px-6 py-4 overflow-y-auto space-y-4 bg-[#F5F4F0] flex-1"
            @submit.prevent="handleSubmit"
          >
            <div
              v-if="errorMsg"
              role="alert"
              class="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {{ errorMsg }}
            </div>

            <div class="bg-white rounded-xl border border-[#E4E4E7] p-5 sm:p-6 space-y-4">
              <div>
                <label for="rj-reason" class="block text-sm font-medium text-[#111827] mb-1.5">
                  Alasan Pelaporan
                </label>
                <select
                  id="rj-reason"
                  v-model="reason"
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                >
                  <option
                    v-for="opt in JOB_REPORT_REASON_OPTIONS"
                    :key="opt"
                    :value="opt"
                  >
                    {{ opt }}
                  </option>
                </select>
                <p class="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Laporan akan ditinjau di Panel Moderasi Admin KerjaIn.
                </p>
              </div>

              <div>
                <label for="rj-note" class="block text-sm font-medium text-[#111827] mb-1.5">
                  Catatan Tambahan
                </label>
                <textarea
                  id="rj-note"
                  v-model="note"
                  rows="3"
                  placeholder="Jelaskan ketidaksesuaian upah, jam kerja, atau kejanggalan lowongan ini..."
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E4E7] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/15 focus:outline-none transition"
                />
              </div>
            </div>
          </form>

          <!-- Footer Sticky -->
          <div class="px-4 sm:px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-[#E4E4E7] bg-white flex flex-col sm:flex-row gap-2.5 sm:justify-end shrink-0">
            <button
              type="button"
              class="min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#F5F4F0] text-sm font-medium text-[#111827] transition-colors"
              @click="emit('close')"
            >
              Batal
            </button>
            <button
              type="submit"
              form="report-job-form"
              class="min-h-[44px] px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
            >
              Kirim Laporan
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
