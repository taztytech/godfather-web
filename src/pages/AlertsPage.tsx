import { BellRing, Clock, Plus, Save, Send, Trash2 } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { api } from '../api'
import { EmptyState, ErrorBanner, formatTime, LoadingBlock, PageHeader } from '../components'
import { useLoad } from '../hooks'
import type { AlertRule } from '../types'

export function AlertsPage() {
  const recipients = useLoad(api.recipients, [], 30_000)
  const rules = useLoad(api.alertRules, [], 30_000)
  const history = useLoad(api.alertHistory, [], 15_000)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')
  const recipientList = Array.isArray(recipients.data) ? recipients.data : []
  const ruleList = Array.isArray(rules.data) ? rules.data : []
  const deliveryList = Array.isArray(history.data) ? history.data : []

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving('recipient')
    setError('')
    try { await api.addRecipient(email, name); setEmail(''); setName(''); await recipients.refresh() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to add recipient') }
    finally { setSaving('') }
  }

  async function remove(id: string) {
    if (!window.confirm('Remove this alert recipient?')) return
    try { await api.deleteRecipient(id); await recipients.refresh() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to remove recipient') }
  }

  async function saveRule(rule: AlertRule, event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSaving(rule.key)
    setError('')
    try {
      const thresholdText = String(data.get('threshold') || '{}')
      await api.updateAlertRule(rule.key, {
        enabled: data.get('enabled') === 'on',
        severity: String(data.get('severity')),
        threshold: JSON.parse(thresholdText) as Record<string, unknown>,
        channels: String(data.get('channels') || '').split(',').map((value) => value.trim()).filter(Boolean),
        cooldown_seconds: Number(data.get('cooldown_seconds')),
      })
      await rules.refresh()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to save alert rule') }
    finally { setSaving('') }
  }

  return <>
    <PageHeader title="Alert command" description="Detection rules, on-call recipients and delivery evidence for every notification." />
    {(error || recipients.error || rules.error || history.error) && <ErrorBanner message={error || recipients.error || rules.error || history.error} />}
    <div className="control-grid">
      <section className="panel span-7"><div className="section-heading"><div><span className="panel-kicker">DETECTION ENGINE</span><h2>Alert rules</h2></div><BellRing size={17} /></div>{rules.loading ? <LoadingBlock /> : <div className="alert-rule-grid">{ruleList.map((rule) => <form key={rule.id} onSubmit={(event) => void saveRule(rule, event)}><header><div><span className={rule.enabled ? 'signal online' : 'signal'} /><div><strong>{rule.name}</strong><small>{rule.key}</small></div></div><label className="switch-label"><input name="enabled" type="checkbox" defaultChecked={rule.enabled} />Enabled</label></header><div className="alert-rule-fields"><label>Severity<select name="severity" defaultValue={rule.severity}><option>info</option><option>warning</option><option>critical</option></select></label><label>Cooldown seconds<input name="cooldown_seconds" type="number" min="30" defaultValue={rule.cooldown_seconds} /></label><label className="wide">Channels, comma separated<input name="channels" defaultValue={rule.channels.join(', ')} /></label><label className="wide">Threshold JSON<textarea name="threshold" defaultValue={JSON.stringify(rule.threshold, null, 2)} /></label></div><footer><span><Clock size={13} />Updated {formatTime(rule.updated_at)}</span><button className="secondary-button" disabled={saving === rule.key}><Save size={14} />Save rule</button></footer></form>)}</div>}</section>
      <section className="panel span-5"><div className="section-heading"><div><span className="panel-kicker">ON-CALL ROUTING</span><h2>Recipients</h2></div><Send size={17} /></div>{recipients.loading ? <LoadingBlock /> : recipientList.length === 0 ? <EmptyState title="No recipients" body="Add an owner email to enable incident alerts." /> : <div className="recipient-list">{recipientList.map((recipient) => <article key={recipient.id}><span className="recipient-icon"><BellRing size={17} /></span><div><strong>{recipient.display_name || recipient.email}</strong><p>{recipient.email}</p><small>Added {formatTime(recipient.created_at)}</small></div><button className="icon-button danger" title="Remove recipient" onClick={() => void remove(recipient.id)}><Trash2 size={17} /></button></article>)}</div>}<form className="compact-form" onSubmit={submit}><label>Display name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Operations owner" /></label><label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="owner@tazty.in" /></label><button className="primary-button" disabled={saving === 'recipient'}><Plus size={15} />Add recipient</button></form></section>
    </div>
    <section className="panel"><div className="section-heading"><div><span className="panel-kicker">DELIVERY LEDGER</span><h2>Notification history</h2></div><Send size={17} /></div>{history.loading ? <LoadingBlock /> : deliveryList.length === 0 ? <EmptyState title="No deliveries" body="Sent and failed notifications will be recorded here." /> : <div className="table-wrap"><table><thead><tr><th>Created</th><th>Rule</th><th>Channel</th><th>Recipient</th><th>Status</th><th>Delivery</th></tr></thead><tbody>{deliveryList.map((delivery) => <tr key={delivery.id}><td>{formatTime(delivery.created_at)}</td><td>{delivery.rule_key || 'system'}</td><td>{delivery.channel}</td><td>{delivery.recipient}</td><td><span className={`status ${delivery.status === 'sent' ? 'status-ok' : delivery.status === 'failed' ? 'status-down' : 'status-unknown'}`}>{delivery.status}</span></td><td>{delivery.error || formatTime(delivery.sent_at)}</td></tr>)}</tbody></table></div>}</section>
  </>
}
