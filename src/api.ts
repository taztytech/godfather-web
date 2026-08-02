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
  business: (days = 30) => request<import('./types').BusinessAnalytics>(`/analytics/business?days=${days}`),
  applications: () => request<import('./types').ManagedApplication[]>('/applications'),
  updatePolicy: (appKey: string, platform: string, policy: Omit<import('./types').AppPolicy, 'id'|'platform'|'updated_at'>) => request<import('./types').AppPolicy>(`/applications/${appKey}/policies/${platform}`, { method:'PUT', body:JSON.stringify(policy) }),
  releases: (appKey:string) => request<import('./types').AppRelease[]>(`/applications/${appKey}/releases`),
  createRelease: (appKey:string, release:Omit<import('./types').AppRelease,'id'|'released_at'|'created_at'|'released_by'>) => request<{id:string}>(`/applications/${appKey}/releases`,{method:'POST',body:JSON.stringify(release)}),
  infrastructure: () => request<import('./types').Infrastructure>('/infrastructure'),
  databases: () => request<import('./types').DatabaseStatus[]>('/operations/databases'),
  redis: () => request<import('./types').RedisStatus>('/operations/redis'),
  backups: () => request<import('./types').BackupRun[]>('/operations/backups'),
  requestBackup: (database_key:string) => request<{id:string;status:string}>('/operations/backups',{method:'POST',body:JSON.stringify({database_key,backup_type:'full'})}),
  remediations: () => request<import('./types').RemediationRun[]>('/operations/remediations'),
  requestRemediation: (service_key:string,action:string,reason:string) => request<{id:string;status:string}>('/operations/remediations',{method:'POST',body:JSON.stringify({service_key,action,reason})}),
  approveRemediation: (id:string) => request<{id:string;status:string}>(`/operations/remediations/${id}/approve`,{method:'POST'}),
  remediationPolicies: () => request<import('./types').RemediationPolicy[]>('/operations/remediation-policies'),
  updateRemediationPolicy: (serviceKey:string, policy:Omit<import('./types').RemediationPolicy,'service_key'|'service_name'|'service_group'|'updated_at'>) => request<{updated:boolean}>(`/operations/remediation-policies/${serviceKey}`,{method:'PUT',body:JSON.stringify(policy)}),
  updateIncidentRca: (id:string, input:Pick<import('./types').Incident,'severity'|'status'|'impact_summary'|'probable_cause'|'confirmed_cause'|'prevention_action'|'recovery_method'>) => request<{updated:boolean}>(`/incidents/${id}`,{method:'PATCH',body:JSON.stringify(input)}),
  sessions: () => request<import('./types').AdminSession[]>('/security/sessions'),
  revokeSession: (id:string) => request<{revoked:boolean}>(`/security/sessions/${id}/revoke`,{method:'POST'}),
  securityEvents: () => request<import('./types').SecurityEvent[]>('/security/events'),
  settings: () => request<import('./types').PlatformSetting[]>('/settings'),
  updateSetting: (key:string,value:unknown) => request<{updated:boolean}>(`/settings/${encodeURIComponent(key)}`,{method:'PATCH',body:JSON.stringify({value})}),
  alertRules: () => request<import('./types').AlertRule[]>('/alert-rules'),
  updateAlertRule: (key:string,input:Pick<import('./types').AlertRule,'enabled'|'severity'|'threshold'|'channels'|'cooldown_seconds'>) => request<{updated:boolean}>(`/alert-rules/${encodeURIComponent(key)}`,{method:'PATCH',body:JSON.stringify(input)}),
  alertHistory: () => request<import('./types').AlertDelivery[]>('/alert-history'),
}
