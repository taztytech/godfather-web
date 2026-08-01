import { useCallback, useEffect, useState } from 'react'

export function useLoad<T>(loader: () => Promise<T>, deps: unknown[] = [], pollMs?: number) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const refresh = useCallback(async () => {
    try { setError(''); setData(await loader()) } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load data') } finally { setLoading(false) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => {
    void refresh()
    if (!pollMs) return
    const timer = window.setInterval(refresh, pollMs)
    return () => window.clearInterval(timer)
  }, [refresh, pollMs])
  return { data, error, loading, refresh }
}

