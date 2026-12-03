export default defineNuxtRouteMiddleware((to) => {
  const {
    currentUser,
    isProfileComplete,
    sessionCookie,
    initPersistedState,
    showFeedback,
  } = useKerjaInState()

  if (import.meta.client) {
    initPersistedState()
  }

  const loggedIn = import.meta.client
    ? currentUser.value.isLoggedIn
    : Boolean(sessionCookie.value?.isLoggedIn || currentUser.value.isLoggedIn)

  const profileComplete = import.meta.client
    ? isProfileComplete.value
    : Boolean(sessionCookie.value?.isProfileComplete || isProfileComplete.value)

  if (!loggedIn) {
    if (to.path !== '/login') {
      showFeedback(
        'Silakan masuk atau daftar akun terlebih dahulu untuk mengakses KerjaIn.',
        'info',
      )
      return navigateTo('/login')
    }
    return
  }

  if (!profileComplete && to.path !== '/onboarding-profil') {
    showFeedback(
      'Lengkapi identitas profil Anda terlebih dahulu sebelum membuka papan pekerjaan.',
      'warning',
    )
    return navigateTo('/onboarding-profil')
  }
})
