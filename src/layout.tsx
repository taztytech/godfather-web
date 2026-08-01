import { Activity, BellRing, ClipboardList, Database, Gauge, LogOut, Menu, ShieldCheck, Siren, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useAuth } from './auth'
import { navigate, usePath } from './navigation'

const nav = [
  { to: '/', label: 'Overview', icon: Gauge },
  { to: '/systems', label: 'Systems', icon: Activity },
  { to: '/datastores', label: 'Datastores', icon: Database },
  { to: '/incidents', label: 'Incidents', icon: Siren },
  { to: '/alerts', label: 'Alerts', icon: BellRing },
  { to: '/audit', label: 'Audit trail', icon: ClipboardList },
]

export function AppLayout({ children }: { children: ReactNode }) {
  const { admin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const path = usePath()
  return <div className="app-shell">
    <aside className={open ? 'sidebar sidebar-open' : 'sidebar'}>
      <div className="brand"><span className="brand-mark"><ShieldCheck size={21} /></span><div><strong>Tazty</strong><small>Godfather</small></div></div>
      <nav>{nav.map(({ to, label, icon: Icon }) => <a key={to} href={to} className={path === to ? 'active' : ''} onClick={(event) => { event.preventDefault(); navigate(to); setOpen(false) }}><Icon size={18} /><span>{label}</span></a>)}</nav>
      <div className="sidebar-user"><div className="avatar">{admin?.display_name?.slice(0, 1).toUpperCase() || 'T'}</div><div><strong>{admin?.display_name || 'Owner'}</strong><small>{admin?.role}</small></div><button className="icon-button" onClick={() => void signOut()} title="Sign out"><LogOut size={17} /></button></div>
    </aside>
    <div className="mobile-bar"><button className="icon-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button><strong>Tazty Godfather</strong></div>
    <main className="main-content">{children}</main>
  </div>
}
