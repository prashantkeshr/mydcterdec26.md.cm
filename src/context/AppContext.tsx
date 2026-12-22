import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SITE } from '@/config/site'
import { getCompare, getTheme, setCompare as saveCompare, setTheme as saveTheme } from '@/lib/storage'
import { loadTaxonomy, type Taxonomy } from '@/lib/data'

type Theme = 'light' | 'dark'
interface Ctx {
  theme: Theme; toggleTheme: () => void
  compare: string[]; toggleCompare: (id: string) => boolean; clearCompare: () => void
  tax: Taxonomy | null; taxError: string | null
}
const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'))
  const [compare, setCompare] = useState<string[]>(() => getCompare())
  const [tax, setTax] = useState<Taxonomy | null>(null)
  const [taxError, setTaxError] = useState<string | null>(null)

  useEffect(() => { loadTaxonomy().then(setTax, (e) => setTaxError(String(e?.message ?? e))) }, [])
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark') }, [theme])
  useEffect(() => { if (!getTheme()) return }, [])

  const toggleTheme = useCallback(() => setThemeState((t) => { const n = t === 'dark' ? 'light' : 'dark'; saveTheme(n); return n }), [])
  const toggleCompare = useCallback((id: string) => {
    let added = false
    setCompare((cur) => {
      let next: string[]
      if (cur.includes(id)) next = cur.filter((x) => x !== id)
      else if (cur.length >= SITE.compareMax) next = cur
      else { next = [...cur, id]; added = true }
      saveCompare(next)
      return next
    })
    return added
  }, [])
  const clearCompare = useCallback(() => { setCompare([]); saveCompare([]) }, [])
  const value = useMemo(() => ({ theme, toggleTheme, compare, toggleCompare, clearCompare, tax, taxError }), [theme, toggleTheme, compare, toggleCompare, clearCompare, tax, taxError])
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}
export function useApp() { const c = useContext(AppCtx); if (!c) throw new Error('useApp outside provider'); return c }
