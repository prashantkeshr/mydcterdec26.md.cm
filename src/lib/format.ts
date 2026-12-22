export const years = (n: number | null) => (n == null ? null : `${n} year${n === 1 ? '' : 's'}`)
export const initials = (name: string) => name.replace(/^(dr|prof)\.?\s+/i, '').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
export const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : null)
export const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(', ')
export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`
