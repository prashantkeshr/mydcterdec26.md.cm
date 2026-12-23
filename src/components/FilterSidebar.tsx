import { X } from 'lucide-react'
import type { Filters } from '@/lib/search'
import { emptyFilters } from '@/lib/search'
import { useTax } from '@/context/useTax'
import LocationSelector from './LocationSelector'
import { VERIFICATION } from '@/config/site'

interface Props { filters: Filters; onChange: (f: Filters) => void; facets: { languages: string[]; qualifications: string[] }; activeCount: number }
export default function FilterSidebar({ filters: f, onChange, facets, activeCount }: Props) {
  const tax = useTax()
  const set = (p: Partial<Filters>) => onChange({ ...f, ...p })
  const spec = f.specialtyIds[0] ?? ''
  const subs = tax.subspecialties.filter((s) => s.specialtyId === spec)
  const scoped = tax.hospitals.filter((h) => (!f.cityId || h.cityId === f.cityId) && (!f.stateId || h.stateId === f.stateId) && (!f.countryId || h.countryId === f.countryId))
  const tooMany = scoped.length > 150
  const hospitals = tooMany ? [] : scoped
  return (
    <form className="grid gap-5" aria-label="Filter doctors" onSubmit={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-sans font-semibold">Filters</h2>
        <button type="button" onClick={() => onChange(emptyFilters)} disabled={!activeCount} className="text-sm text-brand hover:underline disabled:text-muted disabled:no-underline inline-flex items-center gap-1"><X size={14} aria-hidden="true" />Clear all{activeCount ? ` (${activeCount})` : ''}</button>
      </div>
      <div>
        <label className="label" htmlFor="f-spec">Specialty</label>
        <select id="f-spec" className="field" value={spec} onChange={(e) => set({ specialtyIds: e.target.value ? [e.target.value] : [], subspecialtyId: '' })}>
          <option value="">All specialties</option>{tax.specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      {subs.length > 0 && (
        <div>
          <label className="label" htmlFor="f-sub">Subspecialty</label>
          <select id="f-sub" className="field" value={f.subspecialtyId} onChange={(e) => set({ subspecialtyId: e.target.value })}>
            <option value="">All subspecialties</option>{subs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      )}
      <LocationSelector idPrefix="f" countryId={f.countryId} stateId={f.stateId} cityId={f.cityId} onChange={(v) => set({ ...v, hospitalId: '' })} />
      <div>
        <label className="label" htmlFor="f-hosp">Hospital affiliation</label>
        <select id="f-hosp" className="field" value={f.hospitalId} onChange={(e) => set({ hospitalId: e.target.value })}>
          <option value="">{tooMany ? 'Choose a city to pick a hospital' : 'Any hospital'}</option>{hospitals.map((h) => <option key={h.id} value={h.id}>{h.name.replace(/^Demo /, '')}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="f-exp">Experience</label>
        <select id="f-exp" className="field" value={f.expMin} onChange={(e) => set({ expMin: Number(e.target.value) })}>
          <option value={0}>Any</option>{[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}+ years</option>)}
        </select>
        <p className="hint mt-1">Experience is as stated in each record and may be unverified.</p>
      </div>
      <div>
        <label className="label" htmlFor="f-qual">Qualification</label>
        <select id="f-qual" className="field" value={f.qualification} onChange={(e) => set({ qualification: e.target.value })}>
          <option value="">Any</option>{facets.qualifications.map((q) => <option key={q}>{q}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="f-lang">Consultation language</label>
        <select id="f-lang" className="field" value={f.language} onChange={(e) => set({ language: e.target.value })}>
          <option value="">Any</option>{facets.languages.map((q) => <option key={q}>{q}</option>)}
        </select>
      </div>
      <fieldset>
        <legend className="label">Consultation type</legend>
        {([['', 'Any'], ['in-person', 'In-person'], ['online', 'Online']] as const).map(([v, l]) => (
          <label key={v} className="flex items-center gap-2 py-1 text-sm cursor-pointer"><input type="radio" name="consult" checked={f.consultation === v} onChange={() => set({ consultation: v })} className="accent-[var(--brand)]" />{l}</label>
        ))}
      </fieldset>
      <div>
        <label className="label" htmlFor="f-ver">Verification status</label>
        <select id="f-ver" className="field" value={f.verification} onChange={(e) => set({ verification: e.target.value })}>
          <option value="">Any</option>{Object.entries(VERIFICATION).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
    </form>
  )
}
