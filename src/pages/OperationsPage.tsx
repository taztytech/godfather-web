import { Bot, CheckCheck, Cpu, Play, RefreshCw, Save, Server, ShieldAlert } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { api } from '../api'
import { ErrorBanner, formatTime, LoadingBlock, PageHeader, StatusBadge } from '../components'
import { useLoad } from '../hooks'
import type { RemediationPolicy } from '../types'

export function OperationsPage({ recoveryOnly = false }: { recoveryOnly?: boolean }) {
  const infra = useLoad(api.infrastructure, [], 30_000)
  const services = useLoad(api.services, [], 30_000)
  const runs = useLoad(api.remediations, [], 15_000)
  const policies = useLoad(api.remediationPolicies, [], 30_000)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  if (!infra.data) return <LoadingBlock />
  const servicesList = Array.isArray(services.data) ? services.data : []
  const runsList = Array.isArray(runs.data) ? runs.data : []
  const policyList = Array.isArray(policies.data) ? policies.data : []

  async function request(service: string) {
    const reason = window.prompt('Operational reason for this recovery request')
    if (!reason) return
    setBusy(service)
    try { await api.requestRemediation(service, 'restart', reason); await runs.refresh() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Request failed') }
    finally { setBusy('') }
  }

  async function approve(id: string) {
    setBusy(id)
    try { await api.approveRemediation(id); await runs.refresh() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Approval failed') }
    finally { setBusy('') }
  }

  async function savePolicy(policy: RemediationPolicy, event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(policy.service_key)
    try {
      await api.updateRemediationPolicy(policy.service_key, {
        enabled: data.get('enabled') === 'on',
        failure_threshold: Number(data.get('failure_threshold')),
        cooldown_seconds: Number(data.get('cooldown_seconds')),
        max_attempts: Number(data.get('max_attempts')),
        action: String(data.get('action')) as RemediationPolicy['action'],
        require_approval: data.get('require_approval') === 'on',
      })
      await policies.refresh()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to update healing policy') }
    finally { setBusy('') }
  }

  const refresh = () => Promise.all([infra.refresh(), services.refresh(), runs.refresh(), policies.refresh()])
  return <>
    <PageHeader title={recoveryOnly ? 'Recovery automation' : 'Infrastructure command'} description={recoveryOnly ? 'Failure thresholds, approval boundaries and the immutable recovery ledger.' : 'KVM8 node, Swarm workloads and production service telemetry.'} actions={<button className="secondary-button" onClick={() => void refresh()}><RefreshCw size={15} />Refresh</button>} />
    {(error || infra.error || services.error || runs.error || policies.error) && <ErrorBanner message={error || infra.error || services.error || runs.error || policies.error} />}
    {!recoveryOnly && <>
      <section className="node-rack">{infra.data.nodes.map((node) => <article key={node.id}><header><span><Server size={20} /></span><div><small>{node.environment.toUpperCase()} NODE</small><h2>{node.name}</h2></div><StatusBadge healthy={node.status === 'online'} label={node.status} /></header><dl><div><dt>Agent</dt><dd>{node.agent_version || 'Not registered'}</dd></div><div><dt>Last IP</dt><dd>{node.last_ip || '--'}</dd></div><div><dt>Last seen</dt><dd>{formatTime(node.last_seen_at)}</dd></div><div><dt>Capabilities</dt><dd>{node.capabilities.length || 0}</dd></div></dl></article>)}</section>
      <section className="panel"><div className="section-heading"><div><span className="panel-kicker">WORKLOAD MATRIX</span><h2>Production services</h2></div><Cpu size={17} /></div><div className="service-matrix large">{servicesList.map((service) => <article key={service.id}><span className={service.healthy ? 'signal online' : 'signal offline'} /><div><strong>{service.name}</strong><small>{service.url}</small></div><div className="service-actions"><StatusBadge healthy={service.healthy} /><button className="icon-button danger" disabled={busy === service.key} onClick={() => void request(service.key)} title="Request guarded restart"><Play size={15} /></button></div></article>)}</div></section>
    </>}
    {recoveryOnly && <section className="panel"><div className="section-heading"><div><span className="panel-kicker">HEALING POLICY MATRIX</span><h2>Automatic response boundaries</h2></div><ShieldAlert size={17} /></div><div className="healing-policy-grid">{policyList.map((policy) => <form key={policy.service_key} onSubmit={(event) => void savePolicy(policy, event)}><header><div><span className="signal online" /><div><strong>{policy.service_name}</strong><small>{policy.service_group} / {policy.service_key}</small></div></div><label className="switch-label"><input name="enabled" type="checkbox" defaultChecked={policy.enabled} />Enabled</label></header><div className="healing-fields"><label>Failure threshold<input name="failure_threshold" type="number" min="1" max="20" defaultValue={policy.failure_threshold} /></label><label>Cooldown seconds<input name="cooldown_seconds" type="number" min="60" max="86400" defaultValue={policy.cooldown_seconds} /></label><label>Max attempts<input name="max_attempts" type="number" min="1" max="5" defaultValue={policy.max_attempts} /></label><label>Action<select name="action" defaultValue={policy.action}><option>restart</option><option>rollback</option><option>scale</option></select></label></div><footer><label className="switch-label"><input name="require_approval" type="checkbox" defaultChecked={policy.require_approval} />Require owner approval</label><button className="secondary-button" disabled={busy === policy.service_key}><Save size={14} />Save policy</button></footer></form>)}</div></section>}
    <section className="panel"><div className="section-heading"><div><span className="panel-kicker">RECOVERY LEDGER</span><h2>Approval and execution queue</h2></div><Bot size={17} /></div><div className="table-wrap"><table><thead><tr><th>Requested</th><th>Service / action</th><th>Reason</th><th>Status</th><th>Operator</th><th>Control</th></tr></thead><tbody>{runsList.map((run) => <tr key={run.id}><td>{formatTime(run.created_at)}</td><td><strong>{run.service_key}</strong><small>{run.action}</small></td><td>{run.reason}</td><td><span className={`status ${run.status === 'succeeded' ? 'status-ok' : run.status === 'failed' ? 'status-down' : 'status-unknown'}`}>{run.status}</span></td><td>{run.requested_by || 'system'}</td><td>{run.status === 'pending_approval' ? <button className="icon-text-button" disabled={busy === run.id} onClick={() => void approve(run.id)}><CheckCheck size={14} />Approve</button> : <ShieldAlert size={15} />}</td></tr>)}</tbody></table></div></section>
  </>
}
