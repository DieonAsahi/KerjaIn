export default defineNuxtRouteMiddleware(() => {
  // Mode UI Slicing: navigasi bebas antar halaman tanpa redirect paksa terlebih dahulu
  if (import.meta.client) {
    const { initPersistedState } = useKerjaInState()
    initPersistedState()
  }
})
