import { useAuth } from './auth'
import { LoadingBlock } from './components'
import { AppLayout } from './layout'
import { usePath } from './navigation'
import { AlertsPage } from './pages/AlertsPage'
import { AuditPage } from './pages/AuditPage'
import { DatastoresPage } from './pages/DatastoresPage'
import { IncidentsPage } from './pages/IncidentsPage'
import { LoginPage } from './pages/LoginPage'
import { OverviewPage } from './pages/OverviewPage'
import { SystemsPage } from './pages/SystemsPage'

export default function App() {
  const { admin, loading } = useAuth()
  const path = usePath()
  if (loading) return <main className="boot"><LoadingBlock /></main>
  if (!admin) return <LoginPage />
  const pages: Record<string, React.ReactNode> = {
    '/': <OverviewPage />,
    '/systems': <SystemsPage />,
    '/datastores': <DatastoresPage />,
    '/incidents': <IncidentsPage />,
    '/alerts': <AlertsPage />,
    '/audit': <AuditPage />,
  }
  return <AppLayout>{pages[path] || <OverviewPage />}</AppLayout>
}
