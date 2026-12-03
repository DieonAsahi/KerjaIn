export default defineNuxtRouteMiddleware(() => {
  // Mode UI Slicing: halaman /admin dapat dibuka langsung untuk pengecekan tampilan
  if (import.meta.client) {
    const { initPersistedState } = useKerjaInState()
    initPersistedState()
  }
})
