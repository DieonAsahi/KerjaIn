export default defineNuxtRouteMiddleware(() => {
  // Saat SSR awal, tunggu hidrasi client agar localStorage state demo dapat dibaca sebelum validasi
  if (import.meta.server) return

  const { currentUser, initPersistedState, showFeedback } = useKerjaInState()
  initPersistedState()

  if (!currentUser.value.isAdmin) {
    showFeedback(
      'Akses ditolak: Halaman Panel Admin hanya tersedia untuk akun Admin KerjaIn.',
      'warning',
    )
    return navigateTo('/')
  }
})
