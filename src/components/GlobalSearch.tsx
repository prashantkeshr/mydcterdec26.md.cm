import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, MapPin, Search, Stethoscope, User } from 'lucide-react'
import { suggest, type Suggestion } from '@/lib/search'
import { useSearchContext } from '@/lib/useSearchContext'
import { useDebounced } from '@/lib/hooks'
import { useTax } from '@/context/useTax'

const KIND_ICON = { doctor: User, specialty: Stethoscope, condition: Stethoscope, procedure: Stethoscope, hospital: Building2, city: MapPin }

/** Search box with typo-tolerant suggestions. Submits to the doctor directory. */
export default function GlobalSearch({ variant = 'hero', initialQuery = '' }: { variant?: 'hero' | 'bar'; initialQuery?: string }) {
  const nav = useNavigate(); const tax = useTax()
  const [q, setQ] = useState(initialQuery)
  const [country, setCountry] = useState('')
  const [armed, setArmed] = useState(false)
  const [active, setActive] = useState(-1)
  const [open, setOpen] = useState(false)
  const { data: ctx } = useSearchContext(armed)
  const dq = useDebounced(q, 120)
  const items: Suggestion[] = ctx && open ? suggest(dq, ctx, 7) : []
  const id = useId(); const box = useRef<HTMLDivElement>(null)

  const go = (e?: FormEvent) => {
    e?.preventDefault()
    const p = new URLSearchParams(); if (q.trim()) p.set('q', q.trim()); if (country) p.set('country', country)
    nav(`/doctors/${p.toString() ? '?' + p : ''}`)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)) }
    else if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'Enter' && active >= 0 && items[active]) { e.preventDefault(); nav(items[active].to) }
  }
  const hero = variant === 'hero'
  return (
    <form onSubmit={go} role="search" aria-label="Find doctors" className={`grid gap-3 ${hero ? 'grid-cols-[1fr_auto] bg-surface text-fg p-3 rounded-lg ring-1 ring-line' : 'md:grid-cols-[1fr_14rem_auto]'}`}>
      <div className={`relative ${hero ? 'col-span-2' : ''}`} ref={box} onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false) }}>
        <label htmlFor={id} className="sr-only">Search by doctor, specialty, condition, treatment or hospital</label>
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
        <input id={id} className="field !pl-10 !py-3" placeholder="Doctor, specialty, condition, treatment or hospital" value={q} autoComplete="off"
          role="combobox" aria-expanded={items.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined}
          onFocus={() => { setArmed(true); setOpen(true) }} onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1) }} onKeyDown={onKey} />
        {items.length > 0 && (
          <ul id={`${id}-list`} role="listbox" className="absolute z-20 mt-1 w-full card shadow-lg overflow-hidden text-fg">
            {items.map((s, i) => { const I = KIND_ICON[s.kind]; return (
              <li key={s.kind + s.label} id={`${id}-o${i}`} role="option" aria-selected={i === active}>
                <button type="button" tabIndex={-1} className={`w-full text-left px-3 py-2.5 flex items-center gap-3 ${i === active ? 'bg-brand-soft' : 'hover:bg-surface-2'}`} onMouseDown={(e) => e.preventDefault()} onClick={() => nav(s.to)}>
                  <I size={16} className="text-brand shrink-0" aria-hidden="true" /><span className="flex-1 min-w-0 truncate">{s.label}</span><span className="text-xs text-muted shrink-0">{s.hint}</span>
                </button>
              </li>) })}
          </ul>
        )}
      </div>
      <div>
        <label htmlFor={`${id}-c`} className="sr-only">Country</label>
        <div className="relative"><MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
          <select id={`${id}-c`} className="field !pl-10 !py-3" value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">Anywhere in the world</option>{tax.countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></div>
      </div>
      <button className="btn btn-primary !py-3 !px-6" type="submit">Find a Doctor</button>
    </form>
  )
}
