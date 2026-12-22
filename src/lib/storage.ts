// Only lightweight, non-sensitive preferences live in localStorage. Never store patient or medical data here.
const P = 'mydoctar:'
function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(P + key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
}
function write(key: string, value: unknown) { try { localStorage.setItem(P + key, JSON.stringify(value)) } catch { /* storage unavailable */ } }

export const getTheme = () => read<'light' | 'dark' | null>('theme', null)
export const setTheme = (t: 'light' | 'dark') => write('theme', t)
export const getRecent = () => read<string[]>('recent', [])
export function pushRecent(slug: string, max: number) { write('recent', [slug, ...getRecent().filter((s) => s !== slug)].slice(0, max)) }
export const clearRecent = () => write('recent', [])
export const getCompare = () => read<string[]>('compare', [])
export const setCompare = (ids: string[]) => write('compare', ids)
