import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api/v1',
  withCredentials: true,
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original?._retry && !original?.url?.includes('/auth/login')) {
      original._retry = true
      try {
        await api.post('/auth/refresh')
        return api(original)
      } catch {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export type Paginated<T> = {
  data: T[]
  meta: { page: number; limit: number; total: number; pageCount: number }
}

export type Kpi = { value: number; changePct: number }
