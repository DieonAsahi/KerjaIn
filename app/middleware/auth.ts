// Ubah ke `true` saat integrasi penuh Supabase Auth siap untuk produksi
export const ENFORCE_AUTH_FOR_PRODUCTION = false

const GUIDE_EXEMPT_PATHS = [
  '/welcome',
  '/login',
  '/register',
  '/verifikasi-otp',
  '/onboarding-profil',
]

export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.client) {
    const { currentUser, initPersistedState } = useKerjaInState()
    initPersistedState()

    const isExemptRoute =
      GUIDE_EXEMPT_PATHS.includes(to.path) || to.path.startsWith('/paspor')

    try {
      const guideSeen = localStorage.getItem('kerjain_guide_seen') === 'true'
      if (!guideSeen && !isExemptRoute) {
        return navigateTo('/welcome')
      }
    } catch {
      // Abaikan jika akses localStorage dibatasi
    }

    if (ENFORCE_AUTH_FOR_PRODUCTION) {
      const privatePaths = ['/aktivitas', '/obrolan', '/profil', '/admin']
      const isPrivateRoute = privatePaths.some(path => to.path.startsWith(path))
      if (isPrivateRoute && !currentUser.value.isLoggedIn) {
        return navigateTo('/login')
      }
    }
  }
})
