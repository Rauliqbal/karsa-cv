import type { ApiState } from '~/types/api'

export function useCvState() {
  const state = useState<ApiState | null>('cv-state', () => null)
  const loading = useState<boolean>('cv-state-loading', () => false)
  const { request } = useApi()
  const auth = useAppAuth()

  const refresh = async () => {
    if (!auth.isLoaded.value) {
      await new Promise<void>((resolve) => {
        const stop = watch(
          () => auth.isLoaded.value,
          (loaded) => {
            if (!loaded) return
            stop()
            resolve()
          },
          { immediate: true }
        )
      })
    }

    if (!auth.isSignedIn.value) {
      return null
    }

    loading.value = true
    try {
      state.value = await request<ApiState>('/api/state')
      return state.value
    } finally {
      loading.value = false
    }
  }

  const patchState = (next: ApiState) => {
    state.value = next
  }

  return { state, loading, refresh, patchState }
}
