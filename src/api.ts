import type { Admin } from './types'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\/$/, '')

function cookie(name: string) {
  return document.cookie.split('; ').find((part) => part.startsWith(`${name}=`))?.split('=').slice(1).join('=')
}

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method || 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = cookie('godfather_csrf')
    if (csrf) headers.set('X-CSRF-Token', decodeURIComponent(csrf))
  }
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' })
  const payload = await response.json().catch(() => ({ error: `Request failed with HTTP ${response.status}` }))
  if (!response.ok) throw new ApiError(payload.error || 'Request failed', response.status)
  return payload.data as T
}

export const api = {
  requestOtp: (email: string) => request<{ message: string }>('/auth/request-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyOtp: (email: string, code: string) => request<Admin>('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, code }) }),
  me: () => request<Admin>('/auth/me'),
  logout: () => request<{ logged_out: boolean }>('/auth/logout', { method: 'POST' }),
  overview: () => request<import('./types').Overview>('/overview'),
  services: () => request<import('./types').ServiceStatus[]>('/services'),
  checkServices: () => request<unknown[]>('/services/check', { method: 'POST' }),
  datastores: () => request<import('./types').DatastoreStatus[]>('/datastores'),
  hostMetrics: () => request<import('./types').HostMetrics>('/host-metrics'),
  revenue: (period: string) => request<import('./types').Revenue>(`/revenue?period=${encodeURIComponent(period)}`),
  incidents: () => request<import('./types').Incident[]>('/incidents'),
  acknowledgeIncident: (id: string) => request<{ updated: boolean }>(`/incidents/${id}/acknowledge`, { method: 'POST' }),
  recipients: () => request<import('./types').Recipient[]>('/alert-recipients'),
  addRecipient: (email: string, display_name: string) => request<{ saved: boolean }>('/alert-recipients', { method: 'POST', body: JSON.stringify({ email, display_name }) }),
  deleteRecipient: (id: string) => request<{ deleted: boolean }>(`/alert-recipients/${id}`, { method: 'DELETE' }),
  audit: () => request<import('./types').AuditEvent[]>('/audit'),
}
