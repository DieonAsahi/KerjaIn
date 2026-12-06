<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { MapPin } from 'lucide-vue-next'

const isVisible = ref(false)
const isFading = ref(false)

onMounted(() => {
  try {
    if (sessionStorage.getItem('kerjain_splash_seen') === '1') {
      return
    }
    sessionStorage.setItem('kerjain_splash_seen', '1')
  } catch {
    // Abaikan jika sessionStorage dibatasi
  }

  isVisible.value = true

  window.setTimeout(() => {
    isFading.value = true
  }, 950)

  window.setTimeout(() => {
    isVisible.value = false
  }, 1250)
})
</script>

<template>
  <div
    v-if="isVisible"
    class="fixed inset-0 z-[100] bg-[#0F5C54] flex flex-col items-center justify-center px-6 transition-opacity duration-300"
    :class="isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'"
    aria-hidden="true"
  >
    <div class="flex flex-col items-center text-center space-y-3 animate-splash-in">
      <div class="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
        <MapPin class="w-7 h-7 text-white" stroke-width="2" />
      </div>
      <div class="text-xl font-semibold tracking-tight text-white">
        KerjaIn
      </div>
      <p class="text-xs font-normal text-white/80">
        Kerja Harian Terdekat, Upah Jelas
      </p>
      <div class="w-32 h-0.5 rounded-full bg-white/20 overflow-hidden mt-2">
        <div class="h-full bg-white animate-splash-bar" />
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes splashIn {
  from {
    opacity: 0;
    transform: scale(0.94);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes splashBar {
  from {
    width: 0%;
  }
  to {
    width: 100%;
  }
}

.animate-splash-in {
  animation: splashIn 0.35s ease-out forwards;
}

.animate-splash-bar {
  animation: splashBar 0.95s ease-out forwards;
}
</style>
