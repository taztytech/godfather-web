import { CalendarClock, PackageOpen, Plus, Rocket, Save, Smartphone, X } from 'lucide-react'
import { useState } from 'react'
import { api } from '../api'
import { ErrorBanner, formatTime, LoadingBlock, PageHeader } from '../components'
import { useLoad } from '../hooks'
import type { AppPolicy, AppRelease } from '../types'

export function ApplicationsPage({ surface }: { surface: 'mobile' | 'web' }) {
  const apps = useLoad(api.applications, [], 30_000)
  const [editing, setEditing] = useState<string | null>(null)
  const [releaseApp, setReleaseApp] = useState<string | null>(null)
  const [error, setError] = useState('')
  if (!apps.data) return <LoadingBlock />
  const visible = apps.data.filter((app) => app.surface === surface)

  async function save(appKey: string, policy: AppPolicy, form: HTMLFormElement) {
    setError('')
    const data = new FormData(form)
    try {
      await api.updatePolicy(appKey, policy.platform, {
        latest_version: String(data.get('latest_version') || ''),
        latest_build: Number(data.get('latest_build') || 0),
        minimum_version: String(data.get('minimum_version') || ''),
        minimum_build: Number(data.get('minimum_build') || 0),
        update_mode: String(data.get('update_mode')) as AppPolicy['update_mode'],
        store_url: String(data.get('store_url') || ''),
        release_notes: String(data.get('release_notes') || ''),
        rollout_percentage: Number(data.get('rollout_percentage') || 100),
        maintenance_mode: String(data.get('maintenance_mode')) as AppPolicy['maintenance_mode'],
        maintenance_title: String(data.get('maintenance_title') || ''),
        maintenance_reason: String(data.get('maintenance_reason') || ''),
        maintenance_starts_at: data.get('maintenance_starts_at') ? new Date(String(data.get('maintenance_starts_at'))).toISOString() : null,
        maintenance_ends_at: data.get('maintenance_ends_at') ? new Date(String(data.get('maintenance_ends_at'))).toISOString() : null,
        support_url: String(data.get('support_url') || ''),
        allow_internal_bypass: data.get('allow_internal_bypass') === 'on',
      })
      setEditing(null)
      await apps.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save policy')
    }
  }

  return <>
    <PageHeader
      title={surface === 'mobile' ? 'Mobile application control' : 'Web surface control'}
      description={surface === 'mobile'
        ? 'Version enforcement, release ledger, phased rollout and maintenance state for Buyer, Seller and Rider.'
        : 'Release and maintenance policy for seller and rider web experiences.'}
    />
    {(error || apps.error) && <ErrorBanner message={error || apps.error} />}
    <div className="app-control-list">
      {visible.map((app) => <section className="panel app-control" key={app.id}>
        <div className="app-control-head">
          <div className="app-id"><span><Smartphone size={18} /></span><div><small>{app.key.toUpperCase()}</small><h2>{app.name}</h2><p>{app.description}</p></div></div>
          <div className="inline-actions"><button className="secondary-button" onClick={() => setReleaseApp(releaseApp === app.key ? null : app.key)}><PackageOpen size={14} />Releases</button><span className="status status-ok">MANAGED</span></div>
        </div>
        {releaseApp === app.key && <ReleaseConsole appKey={app.key} platforms={app.policies.map((policy) => policy.platform)} />}
        <div className="policy-grid">
          {app.policies.map((policy) => {
            const key = `${app.key}:${policy.platform}`
            return <article key={key} className={policy.maintenance_mode === 'maintenance' ? 'policy-card maintenance' : 'policy-card'}>
              <header><div><small>{policy.platform.toUpperCase()}</small><strong>v{policy.latest_version || 'Not set'} / build {policy.latest_build}</strong></div><button className="secondary-button" onClick={() => setEditing(editing === key ? null : key)}>{editing === key ? 'Close' : 'Manage'}</button></header>
              {editing === key
                ? <PolicyForm policy={policy} onSave={(form) => void save(app.key, policy, form)} />
                : <><div className="policy-stats"><div><small>Minimum build</small><strong>{policy.minimum_build || '--'}</strong></div><div><small>Update mode</small><strong>{policy.update_mode}</strong></div><div><small>Rollout</small><strong>{policy.rollout_percentage}%</strong></div></div><div className="maintenance-line"><CalendarClock size={15} /><div><strong>{policy.maintenance_mode.toUpperCase()}</strong><small>{policy.maintenance_reason || 'No maintenance restriction'}{policy.maintenance_ends_at && ` / until ${formatTime(policy.maintenance_ends_at)}`}</small></div></div></>}
            </article>
          })}
        </div>
      </section>)}
    </div>
  </>
}

function ReleaseConsole({ appKey, platforms }: { appKey: string; platforms: AppPolicy['platform'][] }) {
  const releases = useLoad(() => api.releases(appKey), [appKey], 30_000)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  async function create(form: HTMLFormElement) {
    const data = new FormData(form)
    setError('')
    try {
      await api.createRelease(appKey, {
        platform: String(data.get('platform')) as AppRelease['platform'],
        version_name: String(data.get('version_name') || ''),
        build_number: Number(data.get('build_number') || 0),
        release_notes: String(data.get('release_notes') || ''),
        artifact_url: String(data.get('artifact_url') || ''),
        rollout_percentage: Number(data.get('rollout_percentage') || 100),
        status: String(data.get('status')) as AppRelease['status'],
      })
      setOpen(false)
      await releases.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to create release')
    }
  }
  return <div className="release-console">
    <header><div><span className="panel-kicker">RELEASE LEDGER</span><h3>Published artifacts and rollout state</h3></div><button className="secondary-button" onClick={() => setOpen(!open)}>{open ? <X size={14} /> : <Plus size={14} />}{open ? 'Close' : 'Record release'}</button></header>
    {error && <ErrorBanner message={error} />}
    {open && <form className="release-form" onSubmit={(event) => { event.preventDefault(); void create(event.currentTarget) }}><label>Platform<select name="platform">{platforms.map((platform) => <option key={platform}>{platform}</option>)}</select></label><label>Version<input name="version_name" required placeholder="1.4.0" /></label><label>Build<input name="build_number" type="number" min="0" required /></label><label>Rollout %<input name="rollout_percentage" type="number" min="0" max="100" defaultValue="100" /></label><label>Status<select name="status"><option>draft</option><option>rolling_out</option><option>active</option><option>retired</option></select></label><label className="wide">Artifact or store URL<input name="artifact_url" type="url" /></label><label className="wide">Release notes<textarea name="release_notes" /></label><button className="primary-button"><Rocket size={14} />Record release</button></form>}
    <div className="table-wrap compact-table"><table><thead><tr><th>Created</th><th>Platform</th><th>Version</th><th>Rollout</th><th>Status</th><th>Operator</th></tr></thead><tbody>{releases.data?.map((release) => <tr key={release.id}><td>{formatTime(release.created_at)}</td><td>{release.platform}</td><td><strong>{release.version_name}</strong><small>build {release.build_number}</small></td><td>{release.rollout_percentage}%</td><td><span className={`status ${release.status === 'active' ? 'status-ok' : 'status-unknown'}`}>{release.status}</span></td><td>{release.released_by || 'unassigned'}</td></tr>)}</tbody></table></div>
  </div>
}

function PolicyForm({ policy, onSave }: { policy: AppPolicy; onSave: (form: HTMLFormElement) => void }) {
  return <form className="policy-form" onSubmit={(event) => { event.preventDefault(); onSave(event.currentTarget) }}><div className="form-grid"><label>Latest version<input name="latest_version" defaultValue={policy.latest_version} /></label><label>Latest build<input type="number" name="latest_build" defaultValue={policy.latest_build} /></label><label>Minimum version<input name="minimum_version" defaultValue={policy.minimum_version} /></label><label>Minimum build<input type="number" name="minimum_build" defaultValue={policy.minimum_build} /></label><label>Update mode<select name="update_mode" defaultValue={policy.update_mode}><option>none</option><option>optional</option><option>required</option></select></label><label>Rollout %<input type="number" min="0" max="100" name="rollout_percentage" defaultValue={policy.rollout_percentage} /></label><label className="wide">Store URL<input name="store_url" defaultValue={policy.store_url} /></label><label>Maintenance mode<select name="maintenance_mode" defaultValue={policy.maintenance_mode}><option>normal</option><option>degraded</option><option>maintenance</option></select></label><label>Title<input name="maintenance_title" defaultValue={policy.maintenance_title} /></label><label className="wide">Reason<textarea name="maintenance_reason" defaultValue={policy.maintenance_reason} /></label><label>Starts<CalendarClock size={13} /><input type="datetime-local" name="maintenance_starts_at" defaultValue={localDate(policy.maintenance_starts_at)} /></label><label>Ends<CalendarClock size={13} /><input type="datetime-local" name="maintenance_ends_at" defaultValue={localDate(policy.maintenance_ends_at)} /></label><label className="wide">Support URL<input name="support_url" defaultValue={policy.support_url} /></label><label className="wide">Release notes<textarea name="release_notes" defaultValue={policy.release_notes} /></label><label className="check"><input type="checkbox" name="allow_internal_bypass" defaultChecked={policy.allow_internal_bypass} />Allow internal bypass</label></div><button className="primary-button"><Save size={15} />Save and publish policy</button></form>
}

function localDate(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}
