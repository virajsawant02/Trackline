import { getToken } from './auth'

const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

export async function apiFetch(path, options = {}) {
  const token = getToken()

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(data?.error || `Request failed with ${res.status}`)
  }

  return data
}