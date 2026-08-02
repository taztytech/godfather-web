import { AlertTriangle, CheckCircle2, Clock3, Database, LoaderCircle, ServerCrash, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'

export function StatusBadge({ healthy, label }: { healthy: boolean | null; label?: string }) {
  const cls = healthy === true ? 'status status-ok' : healthy === false ? 'status status-down' : 'status status-unknown'
  const Icon = healthy === true ? CheckCircle2 : healthy === false ? XCircle : Clock3
  return <span className={cls}><Icon size={14} />{label || (healthy === true ? 'Healthy' : healthy === false ? 'Down' : 'Pending')}</span>
}

export function PageHeader({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return <header className="page-header"><div><span className="eyebrow">OPERATIONS MODULE</span><h1>{title}</h1><p>{description}</p></div>{actions && <div className="page-actions">{actions}</div>}</header>
}

export function EmptyState({ icon = 'database', title, body }: { icon?: 'database' | 'incident'; title: string; body: string }) {
  const Icon = icon === 'incident' ? ServerCrash : Database
  return <div className="empty"><Icon size={26} /><strong>{title}</strong><p>{body}</p></div>
}

export function LoadingBlock() { return <div className="loading"><LoaderCircle className="spin" size={20} />Loading live data</div> }
export function ErrorBanner({ message }: { message: string }) { return <div className="error-banner"><AlertTriangle size={18} /><span>{message}</span></div> }

export function formatTime(value?: string | null) {
  if (!value) return 'Not checked'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
export function formatBytes(bytes?: number) {
  if (bytes === undefined) return '—'
  const gb = bytes / 1024 / 1024 / 1024
  return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / 1024 / 1024).toFixed(0)} MB`
}
export function formatMoney(value?: number) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0) }
