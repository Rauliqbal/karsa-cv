export function useApi() {
  const config = useRuntimeConfig()
  const auth = useAppAuth()
  const base = config.public.apiBase as string

  const authHeaders = async () => {
    const headers = new Headers()
    if (config.public.clerkEnabled) {
      const token = await auth.getToken()
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      } else if (auth.isSignedIn.value) {
        console.warn('[api] Clerk session aktif tetapi token tidak tersedia.')
      }
    } else {
      headers.set('x-user-id', config.public.demoUserId as string)
    }
    return headers
  }

  const request = async <T>(path: string, options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: unknown
  } = {}): Promise<T> => {
    const headers = await authHeaders()
    if (options.body !== undefined) headers.set('Content-Type', 'application/json')

    return $fetch<T>(`${base}${path}`, {
      method: options.method ?? 'GET',
      body: options.body as never,
      headers
    })
  }

  const download = async (path: string, filename: string) => {
    const headers = await authHeaders()
    const response = await window.fetch(`${base}${path}`, { headers })
    if (!response.ok) {
      throw new Error((await response.text()) || 'Download failed')
    }
    const blob = await response.blob()
    const href = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = href
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(href)
  }

  return { request, download, base }
}
