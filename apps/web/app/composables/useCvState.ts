import type { ApiState } from '~/types/api'

export function useCvState() {
  const state = useState<ApiState | null>('cv-state', () => null)
  const loading = useState<boolean>('cv-state-loading', () => false)
  const { request } = useApi()

  const refresh = async () => {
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
