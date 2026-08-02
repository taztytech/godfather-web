import { CheckCheck, ClipboardCheck, Pencil, RefreshCw, X } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { api } from '../api'
import { EmptyState, ErrorBanner, formatTime, LoadingBlock, PageHeader, StatusBadge } from '../components'
import { useLoad } from '../hooks'
import type { Incident } from '../types'

export function IncidentsPage() {
  const state = useLoad(api.incidents, [], 30_000)
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const incidents = Array.isArray(state.data) ? state.data : []

  async function acknowledge(id: string) {
    setError('')
    try { await api.acknowledgeIncident(id); await state.refresh() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to acknowledge incident') }
  }

  async function saveRca(incident: Incident, event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSaving(true)
    setError('')
    try {
      await api.updateIncidentRca(incident.id, {
        severity: String(data.get('severity')) as Incident['severity'],
        status: String(data.get('status')) as Incident['status'],
        impact_summary: String(data.get('impact_summary') || ''),
        probable_cause: String(data.get('probable_cause') || ''),
        confirmed_cause: String(data.get('confirmed_cause') || ''),
        prevention_action: String(data.get('prevention_action') || ''),
        recovery_method: String(data.get('recovery_method') || ''),
      })
      setEditing(null)
      await state.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save incident analysis')
    } finally { setSaving(false) }
  }

  return <>
    <PageHeader title="Incident command" description="Outage timeline, recovery time and operator-owned root cause analysis." actions={<button className="secondary-button" onClick={() => void state.refresh()}><RefreshCw size={16} />Refresh</button>} />
    {(error || state.error) && <ErrorBanner message={error || state.error} />}
    {state.loading && <LoadingBlock />}
    {!state.loading && incidents.length === 0
      ? <EmptyState icon="incident" title="No incidents recorded" body="Service failures and recoveries will appear here automatically." />
      : <div className="incident-workbench">{incidents.map((incident) => {
        const severity = incident.severity || 'warning'
        const group = incident.group || 'System'
        return <article className={`panel incident-record severity-${severity}`} key={incident.id}>
        <header className="incident-record-head">
          <div><span className="panel-kicker">{group.toUpperCase()} / {severity.toUpperCase()}</span><h2>{incident.service}</h2><p>{incident.summary}</p></div>
          <div className="incident-controls"><StatusBadge healthy={incident.status === 'resolved'} label={incident.status} />{incident.status === 'open' && <button className="secondary-button" onClick={() => void acknowledge(incident.id)}><CheckCheck size={14} />Acknowledge</button>}<button className="secondary-button" onClick={() => setEditing(editing === incident.id ? null : incident.id)}>{editing === incident.id ? <X size={14} /> : <Pencil size={14} />}{editing === incident.id ? 'Close' : 'RCA'}</button></div>
        </header>
        <div className="incident-timing"><div><small>Detected</small><strong>{formatTime(incident.started_at)}</strong></div><div><small>Resolved</small><strong>{formatTime(incident.resolved_at)}</strong></div><div><small>Recovery time</small><strong>{incident.recovery_seconds == null ? '--' : `${Math.floor(incident.recovery_seconds / 60)}m ${incident.recovery_seconds % 60}s`}</strong></div><div><small>Probe failures</small><strong>{incident.failure_count}</strong></div></div>
        {editing === incident.id
          ? <form className="rca-form" onSubmit={(event) => void saveRca(incident, event)}>
            <label>Severity<select name="severity" defaultValue={incident.severity}><option>info</option><option>warning</option><option>critical</option></select></label>
            <label>Status<select name="status" defaultValue={incident.status}><option>open</option><option>acknowledged</option><option>resolved</option></select></label>
            <label className="wide">Customer and business impact<textarea name="impact_summary" defaultValue={incident.impact_summary} /></label>
            <label>Probable cause<textarea name="probable_cause" defaultValue={incident.probable_cause} /></label>
            <label>Confirmed root cause<textarea name="confirmed_cause" defaultValue={incident.confirmed_cause} /></label>
            <label>Recovery method<textarea name="recovery_method" defaultValue={incident.recovery_method} /></label>
            <label>Prevention action<textarea name="prevention_action" defaultValue={incident.prevention_action} /></label>
            <button className="primary-button" disabled={saving}><ClipboardCheck size={14} />Save analysis</button>
          </form>
          : <div className="rca-summary"><div><small>Impact</small><p>{incident.impact_summary || 'Awaiting operator assessment'}</p></div><div><small>Root cause</small><p>{incident.confirmed_cause || incident.probable_cause || 'Not confirmed'}</p></div><div><small>Recovery</small><p>{incident.recovery_method || 'No recovery method recorded'}</p></div><div><small>Prevention</small><p>{incident.prevention_action || 'Follow-up action not recorded'}</p></div></div>}
      </article>})}</div>}
  </>
}
