import { supabase } from './supabase'

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

async function getAccessToken() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data?.session?.access_token ?? null
}

export async function apiRequest(path, options = {}) {
  const token = await getAccessToken()
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload?.success) {
    const message = payload?.error?.message || `Request failed (${response.status})`
    const err = new Error(message)
    err.status = response.status
    err.code = payload?.error?.code
    throw err
  }

  return payload
}

export const api = {
  health: () => apiRequest('/health'),
  getOverview: () => apiRequest('/practice/overview'),
  getMe: () => apiRequest('/auth/me'),
  getExercises: (params = {}) => {
    const query = new URLSearchParams()
    if (params.category) query.set('category', params.category)
    if (params.page) query.set('page', String(params.page))
    if (params.limit) query.set('limit', String(params.limit))
    const qs = query.toString()
    return apiRequest(`/practice/exercises${qs ? `?${qs}` : ''}`)
  },
  getExercise: (id) => apiRequest(`/practice/exercises/${id}`),
  startSession: (exerciseId) =>
    apiRequest('/practice/sessions', {
      method: 'POST',
      body: JSON.stringify({ exerciseId }),
    }),
  completeSession: (sessionId, data) =>
    apiRequest(`/practice/sessions/${sessionId}/complete`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  getProgressStats: () => apiRequest('/progress/stats'),
  getProgressHistory: (params = {}) => {
    const query = new URLSearchParams()
    if (params.page) query.set('page', String(params.page))
    if (params.limit) query.set('limit', String(params.limit))
    const qs = query.toString()
    return apiRequest(`/progress/history${qs ? `?${qs}` : ''}`)
  },
  getDailyRoutine: (dateKey) =>
    apiRequest(`/progress/daily-routine?dateKey=${encodeURIComponent(dateKey)}`),
  markDailyRoutine: (dateKey, routineId) =>
    apiRequest('/progress/daily-routine', {
      method: 'POST',
      body: JSON.stringify({ dateKey, routineId }),
    }),
  getCustomRiyaz: () => apiRequest('/practice/custom-riyaz'),
  createCustomRiyaz: (data) =>
    apiRequest('/practice/custom-riyaz', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteCustomRiyaz: (id) =>
    apiRequest(`/practice/custom-riyaz/${id}`, {
      method: 'DELETE',
    }),
}
