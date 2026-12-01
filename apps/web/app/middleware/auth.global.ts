export default defineNuxtRouteMiddleware((to) => {
  if (!to.path.startsWith('/dashboard')) return

  const auth = useAppAuth()

  if (!auth.isLoaded.value) return

  if (!auth.isSignedIn.value) {
    return navigateTo(`/sign-in?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
