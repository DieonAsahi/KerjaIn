<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MapPin } from 'lucide-vue-next'

const isVisible = ref(false)
const isFading = ref(false)
let fadeTimer: number | null = null
let hideTimer: number | null = null

onMounted(() => {
  try {
    if (sessionStorage.getItem('kerjain_splash_seen') === 'true') {
      return
    }
  } catch {
    // Abaikan jika sessionStorage dibatasi
  }

  isVisible.value = true

  fadeTimer = window.setTimeout(() => {
    isFading.value = true
  }, 2400)

  hideTimer = window.setTimeout(() => {
    isVisible.value = false
    try {
      sessionStorage.setItem('kerjain_splash_seen', 'true')
    } catch {
      // Abaikan jika sessionStorage dibatasi
    }
  }, 2900)
})

onBeforeUnmount(() => {
  if (fadeTimer !== null) {
    window.clearTimeout(fadeTimer)
    fadeTimer = null
  }
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer)
    hideTimer = null
  }
})
</script>

<template>
  <div
    v-if="isVisible"
    class="fixed inset-0 z-[100] bg-[#0F5C54] flex flex-col items-center justify-center px-6 transition-opacity duration-500"
    :class="isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'"
    aria-hidden="true"
  >
    <div class="flex flex-col items-center text-center space-y-3">
      <div class="flex flex-col items-center space-y-3 animate-splash-logo">
        <div class="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
          <MapPin class="w-7 h-7 text-white" stroke-width="2" />
        </div>
        <div class="text-xl font-semibold tracking-tight text-white">
          KerjaIn
        </div>
      </div>

      <p class="text-xs font-normal text-white/85 animate-splash-tagline">
        Kerja Harian Terdekat, Upah Jelas
      </p>

      <div class="w-36 h-0.5 rounded-full bg-white/20 overflow-hidden mt-2">
        <div class="h-full bg-white animate-splash-bar" />
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes splashLogo {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes splashTagline {
  0%,
  25% {
    opacity: 0;
    transform: translateY(4px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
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

.animate-splash-logo {
  animation: splashLogo 0.55s ease-out forwards;
}

.animate-splash-tagline {
  animation: splashTagline 0.8s ease-out forwards;
}

.animate-splash-bar {
  animation: splashBar 2.2s ease-out forwards;
}
</style>
