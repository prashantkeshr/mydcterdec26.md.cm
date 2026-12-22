import { useTax } from '@/context/useTax'

interface Props { countryId: string; stateId: string; cityId: string; onChange: (v: { countryId: string; stateId: string; cityId: string }) => void; idPrefix?: string }
/** Country → state/province (only where the country has one) → city. */
export default function LocationSelector({ countryId, stateId, cityId, onChange, idPrefix = 'loc' }: Props) {
  const tax = useTax()
  const country = tax.countryById.get(countryId)
  const states = tax.states.filter((s) => s.countryId === countryId)
  const cities = tax.cities.filter((c) => c.countryId === countryId && (!stateId || c.stateId === stateId))
  return (
    <div className="grid gap-3">
      <div>
        <label className="label" htmlFor={`${idPrefix}-c`}>Country</label>
        <select id={`${idPrefix}-c`} className="field" value={countryId} onChange={(e) => onChange({ countryId: e.target.value, stateId: '', cityId: '' })}>
          <option value="">All countries</option>
          {tax.countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {countryId && states.length > 0 && (
        <div>
          <label className="label" htmlFor={`${idPrefix}-s`}>{country?.subdivisionLabel ?? 'State / province'}</label>
          <select id={`${idPrefix}-s`} className="field" value={stateId} onChange={(e) => onChange({ countryId, stateId: e.target.value, cityId: '' })}>
            <option value="">All</option>{states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      )}
      {countryId && cities.length > 0 && (
        <div>
          <label className="label" htmlFor={`${idPrefix}-y`}>City</label>
          <select id={`${idPrefix}-y`} className="field" value={cityId} onChange={(e) => onChange({ countryId, stateId, cityId: e.target.value })}>
            <option value="">All cities</option>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      )}
    </div>
  )
}
