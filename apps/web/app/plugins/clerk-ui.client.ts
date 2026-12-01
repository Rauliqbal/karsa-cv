export default defineNuxtPlugin(() => {
  if (!useRuntimeConfig().public.clerkEnabled) return

  const handler = (event: PromiseRejectionEvent | ErrorEvent) => {
    const message = String((event as PromiseRejectionEvent).reason?.message ?? (event as ErrorEvent).message ?? '')
    if (!message.includes('Failed to load Clerk UI')) return
    event.preventDefault?.()
    console.warn('[clerk] UI Clerk gagal dimuat. Periksa publishable key, domain yang diizinkan, atau pemblokir skrip.')
  }

  window.addEventListener('unhandledrejection', handler)
  window.addEventListener('error', handler)
})
