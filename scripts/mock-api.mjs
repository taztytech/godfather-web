import http from 'node:http'

const now = new Date().toISOString()
const businessSeries = Array.from({ length: 14 }, (_, index) => {
  const date = new Date(Date.now() - (13 - index) * 86_400_000)
  const orders = 112 + ((index * 17) % 61)
  const completed = orders - 5 - (index % 5)
  return { bucket: date.toISOString(), orders, completed_orders: completed, cancelled_orders: orders - completed, gross_sales: 48200 + index * 2150 + (index % 3) * 3800, delivery_fees: 3200 + index * 110, platform_fees: 2860 + index * 135 }
})
const policy = (platform, overrides = {}) => ({ id: `${platform}-policy`, platform, latest_version: '2.8.1', latest_build: 281, minimum_version: '2.6.0', minimum_build: 260, update_mode: 'optional', store_url: 'https://play.google.com/store/apps', release_notes: 'Reliability and checkout improvements', rollout_percentage: 100, maintenance_mode: 'normal', maintenance_title: 'Scheduled maintenance', maintenance_reason: '', maintenance_starts_at: null, maintenance_ends_at: null, support_url: 'mailto:support@tazty.in', allow_internal_bypass: false, updated_at: now, ...overrides })
const responses = {
  '/api/v1/auth/me': { id: '11111111-1111-4111-8111-111111111111', email: 'owner@tazty.in', display_name: 'Tazty Owner', role: 'owner' },
  '/api/v1/overview': { services_total: 4, services_healthy: 3, services_down: 1, active_incidents: 1, generated_at: now },
  '/api/v1/services': [
    { id: '1', key: 'buyer-api', name: 'Buyer API', group: 'Buyer', url: 'https://api.tazty.in/', critical: true, enabled: true, healthy: true, status_code: 200, latency_ms: 82, error: null, checked_at: now },
    { id: '2', key: 'seller-api', name: 'Seller API', group: 'Seller', url: 'https://api-sellers.tazty.in/health/db', critical: true, enabled: true, healthy: true, status_code: 200, latency_ms: 64, error: null, checked_at: now },
    { id: '3', key: 'seller-web', name: 'Seller Web', group: 'Seller', url: 'https://seller.tazty.in/health', critical: true, enabled: true, healthy: false, status_code: 503, latency_ms: 310, error: 'HTTP 503', checked_at: now },
    { id: '4', key: 'rider-api', name: 'Rider Web + API', group: 'Rider', url: 'https://rider.tazty.in/api/v1/health', critical: true, enabled: true, healthy: true, status_code: 200, latency_ms: 91, error: null, checked_at: now },
  ],
  '/api/v1/datastores': [
    { name: 'Buyer PostgreSQL', configured: true, healthy: true, database: 'buyerdb', size_bytes: 55_900_000, latency_ms: 1.4 },
    { name: 'Seller PostgreSQL', configured: true, healthy: true, database: 'sellerdb', size_bytes: 12_700_000, latency_ms: 1.1 },
    { name: 'Rider PostgreSQL', configured: true, healthy: true, database: 'delivery_manager', size_bytes: 641_000_000, latency_ms: 1.7 },
    { name: 'Tazty Redis', configured: true, healthy: true, latency_ms: 0.8 },
  ],
  '/api/v1/host-metrics': { configured: true, load_1m: 0.37, memory_total_bytes: 34_359_738_368, memory_available_bytes: 22_145_925_120, disk_total_bytes: 429_496_729_600, disk_available_bytes: 309_237_645_312, collected_at: now },
  '/api/v1/revenue': { configured: true, period: 'today', orders: 184, gmv: 92_840.5, completed: 171, cancelled: 13 },
  '/api/v1/incidents': [{ id: 'i1', service: 'Seller Web', group: 'Seller', status: 'open', severity: 'critical', summary: 'Health probe returned HTTP 503', impact_summary: 'Partner login was unavailable for six minutes.', probable_cause: 'Stale upstream route after the workload restarted.', confirmed_cause: '', prevention_action: '', recovery_method: 'Swarm service restart requested and route revalidated.', failure_count: 3, started_at: now, acknowledged_at: null, resolved_at: null, recovery_seconds: null, updated_at: now }],
  '/api/v1/alert-recipients': [{ id: 'r1', email: 'ops@tazty.in', display_name: 'Operations', enabled: true, created_at: now }],
  '/api/v1/audit': [{ id: 'a1', action: 'auth.login', target_type: 'admin_session', target_id: 's1', request_ip: '10.0.0.10', metadata: {}, created_at: now, actor_email: 'owner@tazty.in' }],
  '/api/v1/analytics/business': {
    available: true, days: 14, currency: 'INR',
    totals: businessSeries.reduce((total, point) => ({ bucket: now, orders: total.orders + point.orders, completed_orders: total.completed_orders + point.completed_orders, cancelled_orders: total.cancelled_orders + point.cancelled_orders, gross_sales: total.gross_sales + point.gross_sales, delivery_fees: total.delivery_fees + point.delivery_fees, platform_fees: total.platform_fees + point.platform_fees }), { bucket: now, orders: 0, completed_orders: 0, cancelled_orders: 0, gross_sales: 0, delivery_fees: 0, platform_fees: 0 }),
    series: businessSeries,
    basis: { gross_sales: 'Completed order value recorded by the seller order store.', platform_fees: 'Known platform fee fields only; commission is excluded until settlement aggregation is enabled.', cancellations: 'Orders in a cancelled terminal state.' },
  },
  '/api/v1/applications': [
    { id: 'app1', key: 'buyer-mobile', name: 'Buyer Mobile', surface: 'mobile', description: 'Consumer ordering application', service_key: 'buyer-api', enabled: true, updated_at: now, policies: [policy('android'), policy('ios', { latest_build: 98, minimum_build: 91 })] },
    { id: 'app2', key: 'seller-mobile', name: 'Seller Mobile', surface: 'mobile', description: 'Restaurant operations application', service_key: 'seller-api', enabled: true, updated_at: now, policies: [policy('android', { latest_version: '3.4.0', latest_build: 340 }), policy('ios', { latest_version: '3.4.0', latest_build: 112 })] },
    { id: 'app3', key: 'rider-mobile', name: 'Rider Mobile', surface: 'mobile', description: 'Delivery partner application', service_key: 'rider-api', enabled: true, updated_at: now, policies: [policy('android', { latest_version: '1.9.2', latest_build: 192 }), policy('ios', { latest_version: '1.9.2', latest_build: 74 })] },
    { id: 'app4', key: 'seller-web', name: 'Seller Web', surface: 'web', description: 'Seller and admin web console', service_key: 'seller-web', enabled: true, updated_at: now, policies: [policy('web', { latest_version: '2026.08.03', latest_build: 0 })] },
    { id: 'app5', key: 'rider-web', name: 'Rider Web', surface: 'web', description: 'Fleet operations console', service_key: 'rider-api', enabled: true, updated_at: now, policies: [policy('web', { latest_version: '2026.08.03', latest_build: 0 })] },
  ],
  '/api/v1/infrastructure': { nodes: [{ id: 'n1', key: 'kvm8-primary', name: 'Tazty KVM8 Primary', environment: 'production', agent_version: '1.0.0', status: 'online', capabilities: ['docker-swarm','postgres-backup','host-metrics'], last_ip: '187.127.169.90', last_seen_at: now, updated_at: now }], service_count: 6, open_incidents: 1 },
  '/api/v1/operations/databases': [
    { key: 'godfather', configured: true, healthy: true, name: 'godfatherDB', latency_ms: 0.7, size_bytes: 18400000, active_connections: 4, long_running_queries: 0 },
    { key: 'buyer', configured: true, healthy: true, name: 'buyerdb', latency_ms: 1.3, size_bytes: 55900000, active_connections: 18, long_running_queries: 0 },
    { key: 'seller', configured: true, healthy: true, name: 'sellerdb', latency_ms: 1.1, size_bytes: 12700000, active_connections: 11, long_running_queries: 0 },
    { key: 'rider', configured: true, healthy: true, name: 'delivery_manager', latency_ms: 1.6, size_bytes: 641000000, active_connections: 9, long_running_queries: 1 },
  ],
  '/api/v1/operations/redis': { configured: true, healthy: true, latency_ms: 0.6, response: 'PONG' },
  '/api/v1/operations/backups': [
    { id: 'b1', database_key: 'buyer', backup_type: 'full', status: 'verified', location: '/var/backups/tazty/buyer-20260803.dump', size_bytes: 55900000, checksum: 'sha256:demo', started_at: now, completed_at: now, verified_at: now, error: '', created_at: now },
    { id: 'b2', database_key: 'seller', backup_type: 'full', status: 'verified', location: '/var/backups/tazty/seller-20260803.dump', size_bytes: 12700000, checksum: 'sha256:demo', started_at: now, completed_at: now, verified_at: now, error: '', created_at: now },
  ],
  '/api/v1/operations/remediations': [
    { id: 'rr1', incident_id: 'i1', service_key: 'seller-web', action: 'restart', status: 'pending_approval', reason: 'Probe failed three consecutive times', parameters: {}, result: {}, requested_by: null, approved_by: null, started_at: null, completed_at: null, created_at: now },
    { id: 'rr2', incident_id: null, service_key: 'buyer-api', action: 'restart', status: 'succeeded', reason: 'High memory pressure', parameters: {}, result: { duration_seconds: 18 }, requested_by: 'owner@tazty.in', approved_by: 'owner@tazty.in', started_at: now, completed_at: now, created_at: now },
  ],
  '/api/v1/operations/remediation-policies': [
    { service_key: 'buyer-api', service_name: 'Buyer API', service_group: 'Buyer', enabled: true, failure_threshold: 3, cooldown_seconds: 900, max_attempts: 2, action: 'restart', require_approval: true, updated_at: now },
    { service_key: 'seller-api', service_name: 'Seller API', service_group: 'Seller', enabled: true, failure_threshold: 3, cooldown_seconds: 900, max_attempts: 2, action: 'restart', require_approval: true, updated_at: now },
    { service_key: 'seller-web', service_name: 'Seller Web', service_group: 'Seller', enabled: true, failure_threshold: 3, cooldown_seconds: 1200, max_attempts: 2, action: 'restart', require_approval: true, updated_at: now },
    { service_key: 'rider-api', service_name: 'Rider Web + API', service_group: 'Rider', enabled: false, failure_threshold: 4, cooldown_seconds: 1200, max_attempts: 1, action: 'restart', require_approval: true, updated_at: now },
  ],
  '/api/v1/security/sessions': [
    { id: 's1', email: 'owner@tazty.in', display_name: 'Tazty Owner', role: 'owner', ip: '103.249.204.94', user_agent: 'Chrome 139 / Windows 11', expires_at: new Date(Date.now() + 8 * 3600000).toISOString(), revoked_at: null, last_seen_at: now, created_at: now },
    { id: 's2', email: 'ops@tazty.in', display_name: 'Operations', role: 'operator', ip: '49.37.118.22', user_agent: 'Safari / iPhone', expires_at: new Date(Date.now() - 3600000).toISOString(), revoked_at: now, last_seen_at: now, created_at: now },
  ],
  '/api/v1/security/events': [
    { id: 'se1', event_type: 'auth.otp_verified', outcome: 'success', ip: '103.249.204.94', user_agent: 'Chrome 139 / Windows 11', risk_score: 5, metadata: {}, created_at: now, admin_email: 'owner@tazty.in' },
    { id: 'se2', event_type: 'auth.otp_failed', outcome: 'denied', ip: '45.133.1.7', user_agent: 'Unknown client', risk_score: 80, metadata: { attempts: 3 }, created_at: now, admin_email: null },
  ],
  '/api/v1/settings': [
    { key: 'incident.auto_close_minutes', category: 'incidents', value: 5, sensitive: false, updated_at: now },
    { key: 'backup.retention_days', category: 'data', value: 30, sensitive: false, updated_at: now },
    { key: 'security.session_hours', category: 'security', value: 12, sensitive: false, updated_at: now },
  ],
  '/api/v1/alert-rules': [
    { id: 'ar1', key: 'service-down', name: 'Critical service unavailable', severity: 'critical', enabled: true, threshold: { consecutive_failures: 3 }, channels: ['email'], cooldown_seconds: 900, updated_at: now },
    { id: 'ar2', key: 'database-latency', name: 'Database latency elevated', severity: 'warning', enabled: true, threshold: { latency_ms: 250 }, channels: ['email'], cooldown_seconds: 1800, updated_at: now },
  ],
  '/api/v1/alert-history': [
    { id: 'ad1', channel: 'email', recipient: 'ops@tazty.in', status: 'sent', error: '', sent_at: now, created_at: now, rule_key: 'service-down' },
    { id: 'ad2', channel: 'email', recipient: 'owner@tazty.in', status: 'failed', error: 'SMTP timeout after 8 seconds', sent_at: null, created_at: now, rule_key: 'service-down' },
  ],
}

const port = Number(process.env.MOCK_API_PORT || 18080)

http.createServer((request, response) => {
  const requestOrigin = request.headers.origin
  const allowedOrigin = /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(requestOrigin ?? '')
    ? requestOrigin
    : 'http://127.0.0.1:5173'

  response.setHeader('Access-Control-Allow-Origin', allowedOrigin)
  response.setHeader('Access-Control-Allow-Credentials', 'true')
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token')
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  if (request.method === 'OPTIONS') {
    response.writeHead(204).end()
    return
  }
  const pathname = new URL(request.url ?? '/', 'http://127.0.0.1').pathname
  if (process.env.MOCK_UNAUTHENTICATED === 'true' && pathname === '/api/v1/auth/me') {
    response.writeHead(401, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ success: false, error: { message: 'Unauthenticated' } }))
    return
  }
  let data = responses[pathname]
  if (!data && /^\/api\/v1\/applications\/[^/]+\/releases$/.test(pathname)) {
    data = request.method === 'GET'
      ? [{ id: 'rel1', platform: 'android', version_name: '2.8.1', build_number: 281, release_notes: 'Reliability and checkout improvements', artifact_url: 'https://play.google.com/store/apps', rollout_percentage: 100, status: 'active', released_at: now, created_at: now, released_by: 'owner@tazty.in' }]
      : { id: 'rel-new' }
  }
  if (!data && request.method !== 'GET') data = { updated: true, saved: true, deleted: true, status: 'pending_approval' }
  if (!data) data = {}
  response.setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify({ success: true, data }))
}).listen(port, '127.0.0.1', () => {
  console.log(`Godfather mock API listening on http://127.0.0.1:${port}`)
})
