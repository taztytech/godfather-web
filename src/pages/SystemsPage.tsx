import { ExternalLink, RefreshCw } from 'lucide-react'
import { api } from '../api'
import { ErrorBanner, formatTime, LoadingBlock, PageHeader, StatusBadge } from '../components'
import { useLoad } from '../hooks'

export function SystemsPage() {
  const state = useLoad(api.services, [], 30_000)
  async function run() { await api.checkServices(); await state.refresh() }
  return <><PageHeader title="Systems" description="Production endpoints monitored from the Godfather API." actions={<button className="primary-button compact" onClick={() => void run()}><RefreshCw size={16} />Check now</button>} />
    {state.error && <ErrorBanner message={state.error} />}{state.loading && <LoadingBlock />}
    <section className="panel"><div className="table-wrap"><table><thead><tr><th>System</th><th>Endpoint</th><th>Health</th><th>HTTP</th><th>Latency</th><th>Last checked</th></tr></thead><tbody>{state.data?.map((service) => <tr key={service.id}><td><strong>{service.name}</strong><small>{service.group}{service.critical ? ' · Critical' : ''}</small></td><td><a className="endpoint" href={service.url} target="_blank" rel="noreferrer">{service.url}<ExternalLink size={13} /></a></td><td><StatusBadge healthy={service.healthy} /></td><td>{service.status_code || '—'}</td><td>{service.latency_ms == null ? '—' : `${service.latency_ms} ms`}</td><td>{formatTime(service.checked_at)}</td></tr>)}</tbody></table></div></section>
  </>
}

