import { ENFORCE_AUTH_FOR_PRODUCTION } from './auth'

export default defineNuxtRouteMiddleware(() => {
  if (import.meta.client) {
    const { currentUser, initPersistedState } = useKerjaInState()
    initPersistedState()

    if (ENFORCE_AUTH_FOR_PRODUCTION) {
      if (!currentUser.value.isLoggedIn) {
        return navigateTo('/login')
      }
      if (!currentUser.value.isAdmin) {
        return navigateTo('/beranda')
      }
    }
  }
})
