import { CheckCheck, RefreshCw } from 'lucide-react'
import { api } from '../api'
import { EmptyState, ErrorBanner, formatTime, LoadingBlock, PageHeader, StatusBadge } from '../components'
import { useLoad } from '../hooks'

export function IncidentsPage() {
  const state = useLoad(api.incidents, [], 30_000)
  async function acknowledge(id: string) { await api.acknowledgeIncident(id); await state.refresh() }
  return <><PageHeader title="Incidents" description="Automatic outage timeline and operator acknowledgements." actions={<button className="secondary-button" onClick={() => void state.refresh()}><RefreshCw size={16} />Refresh</button>} />
    {state.error && <ErrorBanner message={state.error} />}{state.loading && <LoadingBlock />}
    {!state.loading && state.data?.length === 0 ? <EmptyState icon="incident" title="No incidents recorded" body="Service failures and recoveries will appear here automatically." /> : <section className="panel"><div className="table-wrap"><table><thead><tr><th>Service</th><th>Status</th><th>Summary</th><th>Failures</th><th>Started</th><th>Action</th></tr></thead><tbody>{state.data?.map((incident) => <tr key={incident.id}><td><strong>{incident.service}</strong><small>{incident.group}</small></td><td><StatusBadge healthy={incident.status === 'resolved'} label={incident.status} /></td><td className="summary-cell">{incident.summary}</td><td>{incident.failure_count}</td><td>{formatTime(incident.started_at)}</td><td>{incident.status === 'open' ? <button className="icon-text-button" onClick={() => void acknowledge(incident.id)}><CheckCheck size={15} />Acknowledge</button> : '—'}</td></tr>)}</tbody></table></div></section>}
  </>
}

