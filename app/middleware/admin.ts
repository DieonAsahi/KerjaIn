export default defineNuxtRouteMiddleware(() => {
  const { currentUser, sessionCookie, initPersistedState, showFeedback } = useKerjaInState()

  if (import.meta.client) {
    initPersistedState()
  }

  const isAdmin = import.meta.client
    ? currentUser.value.isAdmin
    : Boolean(sessionCookie.value?.isAdmin || currentUser.value.isAdmin)

  if (!isAdmin) {
    showFeedback(
      'Akses ditolak: Halaman Panel Admin hanya tersedia untuk akun Admin KerjaIn.',
      'warning',
    )
    return navigateTo('/')
  }
})
