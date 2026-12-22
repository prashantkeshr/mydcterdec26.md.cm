import { useEffect, useState } from 'react'

export interface AsyncState<T> { data: T | null; loading: boolean; error: string | null }
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [s, set] = useState<AsyncState<T>>({ data: null, loading: true, error: null })
  useEffect(() => {
    let live = true
    set((p) => ({ data: p.data, loading: true, error: null }))
    fn().then((data) => live && set({ data, loading: false, error: null }), (e) => live && set({ data: null, loading: false, error: String(e?.message ?? e) }))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return s
}
export function useDebounced<T>(value: T, ms = 180): T {
  const [v, set] = useState(value)
  useEffect(() => { const t = setTimeout(() => set(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}
