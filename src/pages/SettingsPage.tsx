import { Save, Settings2, SlidersHorizontal } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { api } from '../api'
import { ErrorBanner, formatTime, LoadingBlock, PageHeader } from '../components'
import { useLoad } from '../hooks'
import type { PlatformSetting } from '../types'

export function SettingsPage() {
  const settings = useLoad(api.settings, [], 60_000)
  const [editing, setEditing] = useState<string | null>(null)
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')
  if (!settings.data) return <LoadingBlock />

  async function save(setting: PlatformSetting, event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSaving(setting.key)
    setError('')
    try {
      const value = JSON.parse(String(data.get('value') || 'null')) as unknown
      await api.updateSetting(setting.key, value)
      setEditing(null)
      await settings.refresh()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to update setting') }
    finally { setSaving('') }
  }

  return <>
    <PageHeader title="Control-plane settings" description="Audited operational defaults and security policy stored as typed JSON values." />
    {(error || settings.error) && <ErrorBanner message={error || settings.error} />}
    <section className="panel"><div className="section-heading"><div><span className="panel-kicker">PLATFORM POLICY</span><h2>Runtime settings</h2></div><Settings2 size={17} /></div><div className="setting-editor-list">{settings.data.map((setting) => <article key={setting.key}><header><span><SlidersHorizontal size={15} /></span><div><strong>{setting.key}</strong><small>{setting.category} / updated {formatTime(setting.updated_at)}</small></div><button className="secondary-button" onClick={() => setEditing(editing === setting.key ? null : setting.key)}>{editing === setting.key ? 'Close' : 'Edit'}</button></header>{editing === setting.key ? <form onSubmit={(event) => void save(setting, event)}><label>JSON value<textarea name="value" defaultValue={JSON.stringify(setting.value, null, 2)} spellCheck={false} /></label><p>Use valid JSON: strings require quotes, booleans use true or false, and objects use braces.</p><button className="primary-button" disabled={saving === setting.key}><Save size={14} />Save setting</button></form> : <pre>{setting.sensitive ? 'REDACTED' : JSON.stringify(setting.value, null, 2)}</pre>}</article>)}</div></section>
  </>
}
