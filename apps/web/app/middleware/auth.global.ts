export default defineNuxtRouteMiddleware(async (to) => {
  const path = to.path
  const needsAuth = path.startsWith('/dashboard')
    || path.startsWith('/studio')
    || path.startsWith('/admin')

  if (!needsAuth) return

  const auth = useAppAuth()
  const { state, refresh } = useCvState()

  if (!auth.isLoaded.value) return

  if (!auth.isSignedIn.value) {
    return navigateTo(`/sign-in?redirect=${encodeURIComponent(to.fullPath)}`)
  }

  if (!state.value) {
    try {
      await refresh()
    } catch {
      // The page can render its own error state.
    }
  }

  const role = state.value?.user?.role ?? 'guest'

  if (path.startsWith('/studio') && !canUseTemplateStudio(role)) {
    return navigateTo('/dashboard')
  }

  if (path.startsWith('/admin') && !isAdminRole(role)) {
    return navigateTo('/dashboard')
  }
})
