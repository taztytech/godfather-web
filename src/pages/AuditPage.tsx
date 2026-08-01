import { RefreshCw } from 'lucide-react'
import { api } from '../api'
import { ErrorBanner, formatTime, LoadingBlock, PageHeader } from '../components'
import { useLoad } from '../hooks'

export function AuditPage() {
  const state = useLoad(api.audit)
  return <><PageHeader title="Audit trail" description="Security-sensitive actions recorded by the Godfather API." actions={<button className="secondary-button" onClick={() => void state.refresh()}><RefreshCw size={16} />Refresh</button>} />{state.error && <ErrorBanner message={state.error} />}{state.loading && <LoadingBlock />}
    <section className="panel"><div className="table-wrap"><table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th><th>Source IP</th></tr></thead><tbody>{state.data?.map((event) => <tr key={event.id}><td>{formatTime(event.created_at)}</td><td>{event.actor_email || 'System'}</td><td><code>{event.action}</code></td><td>{event.target_type}{event.target_id ? ` · ${event.target_id}` : ''}</td><td><code>{event.request_ip || 'internal'}</code></td></tr>)}</tbody></table></div></section>
  </>
}

