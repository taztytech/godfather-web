import { Activity, IndianRupee, RefreshCw, ServerCrash, ShoppingBag } from 'lucide-react'
import { api } from '../api'
import { EmptyState, ErrorBanner, formatMoney, formatTime, LoadingBlock, PageHeader, StatusBadge } from '../components'
import { useLoad } from '../hooks'

export function OverviewPage() {
  const overview = useLoad(api.overview, [], 30_000)
  const services = useLoad(api.services, [], 30_000)
  const incidents = useLoad(api.incidents, [], 30_000)
  const revenue = useLoad(() => api.revenue('today'), [], 60_000)
  const errors = [overview.error, services.error, incidents.error, revenue.error].filter(Boolean)
  const open = incidents.data?.filter((item) => item.status !== 'resolved') || []
  async function refresh() { await api.checkServices(); await Promise.all([overview.refresh(), services.refresh(), incidents.refresh(), revenue.refresh()]) }
  return <>
    <PageHeader title="Operations overview" description="Live production status across the Tazty platform." actions={<button className="secondary-button" onClick={() => void refresh()}><RefreshCw size={16} />Run checks</button>} />
    {errors.length > 0 && <ErrorBanner message={errors[0]} />}
    {!overview.data ? <LoadingBlock /> : <section className="metric-strip">
      <article><span className="metric-icon green"><Activity size={19} /></span><div><small>Healthy services</small><strong>{overview.data.services_healthy}/{overview.data.services_total}</strong></div></article>
      <article><span className="metric-icon red"><ServerCrash size={19} /></span><div><small>Active incidents</small><strong>{overview.data.active_incidents}</strong></div></article>
      <article><span className="metric-icon teal"><IndianRupee size={19} /></span><div><small>Today GMV</small><strong>{revenue.data?.configured ? formatMoney(revenue.data.gmv) : 'Not linked'}</strong></div></article>
      <article><span className="metric-icon amber"><ShoppingBag size={19} /></span><div><small>Today orders</small><strong>{revenue.data?.configured ? revenue.data.orders : '—'}</strong></div></article>
    </section>}
    <div className="overview-grid">
      <section className="panel wide"><div className="section-heading"><div><h2>Live systems</h2><p>Most recent application health checks</p></div><span className="updated">Updated {formatTime(overview.data?.generated_at)}</span></div>
        <div className="table-wrap"><table><thead><tr><th>Service</th><th>Group</th><th>Status</th><th>Latency</th><th>Last check</th></tr></thead><tbody>{services.data?.map((service) => <tr key={service.id}><td><strong>{service.name}</strong><small>{service.url}</small></td><td>{service.group}</td><td><StatusBadge healthy={service.healthy} /></td><td>{service.latency_ms == null ? '—' : `${service.latency_ms} ms`}</td><td>{formatTime(service.checked_at)}</td></tr>)}</tbody></table></div>
      </section>
      <section className="panel"><div className="section-heading"><div><h2>Active incidents</h2><p>Items needing attention</p></div></div>
        {open.length === 0 ? <EmptyState icon="incident" title="All quiet" body="No active production incidents." /> : <div className="incident-list">{open.slice(0, 5).map((incident) => <article key={incident.id}><span className={`severity-dot ${incident.status}`} /><div><strong>{incident.service}</strong><p>{incident.summary}</p><small>{formatTime(incident.started_at)}</small></div></article>)}</div>}
      </section>
    </div>
  </>
}

