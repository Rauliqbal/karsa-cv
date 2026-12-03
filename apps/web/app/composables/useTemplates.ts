import type { ApiTemplate } from '~/types/api'

export function useTemplates() {
  const templates = useState<ApiTemplate[]>('cv-templates', () => [...cvTemplates])
  const { request } = useApi()

  const refresh = async () => {
    try {
      const list = await request<ApiTemplate[]>('/api/templates')
      if (Array.isArray(list) && list.length) {
        templates.value = list
      }
    } catch (error) {
      if (import.meta.dev) {
        console.warn('[templates] gagal memuat template dari API', error)
      }
    }
  }

  const find = (id: string | undefined) => {
    return templates.value.find(template => template.id === id)
      ?? templates.value[0]
      ?? cvTemplates[0]!
  }

  return { templates, refresh, find }
}
