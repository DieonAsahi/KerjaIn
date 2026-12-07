<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { MapPin } from 'lucide-vue-next'

let redirectTimer: number | null = null

onMounted(() => {
  try {
    sessionStorage.setItem('kerjain_splash_seen', 'true')
  } catch {
    // Abaikan jika sessionStorage dibatasi
  }

  redirectTimer = window.setTimeout(() => {
    let guideSeen = false
    let onboardingDone = false

    try {
      guideSeen = localStorage.getItem('kerjain_guide_seen') === 'true'
      onboardingDone = localStorage.getItem('kerjain_onboarding_done') === 'true'
    } catch {
      // Abaikan jika localStorage dibatasi
    }

    if (!guideSeen) {
      navigateTo('/welcome', { replace: true })
    } else if (!onboardingDone) {
      navigateTo('/login', { replace: true })
    } else {
      navigateTo('/beranda', { replace: true })
    }
  }, 2000)
})

onBeforeUnmount(() => {
  if (redirectTimer !== null) {
    window.clearTimeout(redirectTimer)
    redirectTimer = null
  }
})
</script>

<template>
  <div class="min-h-[100dvh] w-full bg-[#18181B] flex flex-col items-center justify-center px-6 text-center select-none">
    <div class="flex flex-col items-center gap-4">
      <div class="w-16 h-16 rounded-xl bg-[#D95D24] text-white flex items-center justify-center">
        <MapPin class="w-8 h-8" />
      </div>
      <div class="space-y-1.5">
        <h1 class="text-xl sm:text-2xl font-semibold tracking-tight text-white">
          KerjaIn
        </h1>
        <p class="text-sm text-white/85">
          Kerja Harian Terdekat, Upah Jelas
        </p>
      </div>
      <div class="w-40 h-1 rounded-none bg-white/15 overflow-hidden mt-2">
        <div class="h-full w-full bg-[#D95D24] animate-pulse" />
      </div>
    </div>
  </div>
</template>
