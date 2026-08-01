import http from 'node:http'

const now = new Date().toISOString()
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
  '/api/v1/incidents': [{ id: 'i1', service: 'Seller Web', group: 'Seller', status: 'open', summary: 'Health probe returned HTTP 503', failure_count: 3, started_at: now, acknowledged_at: null, resolved_at: null, updated_at: now }],
  '/api/v1/alert-recipients': [{ id: 'r1', email: 'ops@tazty.in', display_name: 'Operations', enabled: true, created_at: now }],
  '/api/v1/audit': [{ id: 'a1', action: 'auth.login', target_type: 'admin_session', target_id: 's1', request_ip: '10.0.0.10', metadata: {}, created_at: now, actor_email: 'owner@tazty.in' }],
}

const port = Number(process.env.MOCK_API_PORT || 18080)

http.createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:5173')
  response.setHeader('Access-Control-Allow-Credentials', 'true')
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token')
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  if (request.method === 'OPTIONS') {
    response.writeHead(204).end()
    return
  }
  const pathname = new URL(request.url ?? '/', 'http://127.0.0.1').pathname
  const data = responses[pathname] ?? {}
  response.setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify({ success: true, data }))
}).listen(port, '127.0.0.1', () => {
  console.log(`Godfather mock API listening on http://127.0.0.1:${port}`)
})
