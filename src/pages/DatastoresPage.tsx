import { Cpu, Database, HardDrive, MemoryStick, RefreshCw } from 'lucide-react'
import { api } from '../api'
import { ErrorBanner, formatBytes, LoadingBlock, PageHeader, StatusBadge } from '../components'
import { useLoad } from '../hooks'

export function DatastoresPage() {
  const state = useLoad(api.datastores, [], 30_000)
  const host = useLoad(api.hostMetrics, [], 30_000)
  const memoryUsed = host.data?.memory_total_bytes && host.data?.memory_available_bytes !== undefined ? 100 - (host.data.memory_available_bytes / host.data.memory_total_bytes * 100) : null
  const diskUsed = host.data?.disk_total_bytes && host.data?.disk_available_bytes !== undefined ? 100 - (host.data.disk_available_bytes / host.data.disk_total_bytes * 100) : null
  return <><PageHeader title="Datastores" description="Read-only connectivity and size checks for production data services." actions={<button className="secondary-button" onClick={() => void state.refresh()}><RefreshCw size={16} />Refresh</button>} />
    <div className="notice"><HardDrive size={18} /><span>Godfather uses dedicated read-only credentials for application databases. No business records can be edited here.</span></div>
    {(state.error || host.error) && <ErrorBanner message={state.error || host.error} />}
    {host.data?.configured && <section className="host-strip"><article><Cpu size={19} /><div><small>Host load (1m)</small><strong>{host.data.load_1m?.toFixed(2) ?? '—'}</strong></div></article><article><MemoryStick size={19} /><div><small>Memory used</small><strong>{memoryUsed == null ? '—' : `${memoryUsed.toFixed(1)}%`}</strong></div></article><article><HardDrive size={19} /><div><small>Disk used</small><strong>{diskUsed == null ? '—' : `${diskUsed.toFixed(1)}%`}</strong></div></article></section>}
    {!host.loading && host.data && !host.data.configured && <div className="notice"><Cpu size={18} /><span>Host metrics are ready but not linked. Set <code>NODE_EXPORTER_URL</code> on the API to enable KVM8 CPU, memory, and disk telemetry.</span></div>}
    {state.loading && <LoadingBlock />}
    <section className="datastore-list">{state.data?.map((item) => <article key={item.name}><span className="datastore-icon"><Database size={20} /></span><div><h2>{item.name}</h2><p>{item.configured ? item.database || 'Connected service' : 'Connection not configured'}</p></div><dl><div><dt>Status</dt><dd><StatusBadge healthy={item.healthy} label={!item.configured ? 'Not linked' : undefined} /></dd></div><div><dt>Latency</dt><dd>{item.latency_ms == null ? '—' : `${item.latency_ms} ms`}</dd></div><div><dt>Database size</dt><dd>{formatBytes(item.size_bytes)}</dd></div></dl></article>)}</section>
  </>
}
