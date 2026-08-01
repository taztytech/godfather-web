import { BellRing, Plus, Trash2 } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { api } from '../api'
import { EmptyState, ErrorBanner, formatTime, LoadingBlock, PageHeader } from '../components'
import { useLoad } from '../hooks'

export function AlertsPage() {
  const state = useLoad(api.recipients)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  async function submit(event: FormEvent) { event.preventDefault(); setSaving(true); try { await api.addRecipient(email, name); setEmail(''); setName(''); await state.refresh() } finally { setSaving(false) } }
  async function remove(id: string) { if (!window.confirm('Remove this alert recipient?')) return; await api.deleteRecipient(id); await state.refresh() }
  return <><PageHeader title="Alert recipients" description="People notified immediately when a critical system fails or recovers." />
    {state.error && <ErrorBanner message={state.error} />}
    <div className="settings-grid"><section className="panel"><div className="section-heading"><div><h2>Recipients</h2><p>Email delivery list</p></div></div>{state.loading ? <LoadingBlock /> : state.data?.length === 0 ? <EmptyState title="No recipients" body="Add an owner email to enable incident alerts." /> : <div className="recipient-list">{state.data?.map((recipient) => <article key={recipient.id}><span className="recipient-icon"><BellRing size={17} /></span><div><strong>{recipient.display_name || recipient.email}</strong><p>{recipient.email}</p><small>Added {formatTime(recipient.created_at)}</small></div><button className="icon-button danger" title="Remove recipient" onClick={() => void remove(recipient.id)}><Trash2 size={17} /></button></article>)}</div>}</section>
      <section className="panel form-panel"><h2>Add recipient</h2><p>Use a monitored mailbox or the direct email of an on-call owner.</p><form onSubmit={submit}><label>Display name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Operations owner" /></label><label>Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@tazty.in" /></label><button className="primary-button" disabled={saving}><Plus size={17} />Add recipient</button></form></section></div>
  </>
}

