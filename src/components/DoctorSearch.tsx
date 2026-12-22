import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { applyFilters, emptyFilters, facets as buildFacets, searchDoctors, type Filters, type Sort } from '@/lib/search'
import { useSearchContext } from '@/lib/useSearchContext'
import { SITE } from '@/config/site'
import { DoctorCard } from './cards'
import FilterSidebar from './FilterSidebar'
import GlobalSearch from './GlobalSearch'
import { EmptyState, ErrorState, Loading, Pagination } from './ui'
import { useTax } from '@/context/useTax'

const toFilters = (p: URLSearchParams): Filters => ({
  specialtyIds: p.get('specialty') ? [p.get('specialty')!] : [], subspecialtyId: p.get('sub') ?? '', countryId: p.get('country') ?? '', stateId: p.get('state') ?? '', cityId: p.get('city') ?? '',
  hospitalId: p.get('hospital') ?? '', expMin: Number(p.get('exp') ?? 0), qualification: p.get('qual') ?? '', language: p.get('lang') ?? '', consultation: (p.get('consult') as Filters['consultation']) ?? '', verification: p.get('ver') ?? '',
})
const fromFilters = (f: Filters, q: string, sort: Sort): Record<string, string> => {
  const o: Record<string, string> = {}
  const put = (k: string, v: string | number) => { if (v) o[k] = String(v) }
  put('q', q); put('specialty', f.specialtyIds[0] ?? ''); put('sub', f.subspecialtyId); put('country', f.countryId); put('state', f.stateId); put('city', f.cityId); put('hospital', f.hospitalId)
  put('exp', f.expMin); put('qual', f.qualification); put('lang', f.language); put('consult', f.consultation); put('ver', f.verification); if (sort !== 'relevance') o.sort = sort
  return o
}

/** Doctor directory: query, filters, sort and pagination all live in the URL so results are shareable. */
export default function DoctorSearch({ presetFilters }: { presetFilters?: Partial<Filters> }) {
  const [params, setParams] = useSearchParams()
  const tax = useTax()
  const { data: ctx, error } = useSearchContext(true)
  const [showFilters, setShowFilters] = useState(false)
  const q = params.get('q') ?? ''
  const sort = (params.get('sort') as Sort) || 'relevance'
  const page = Math.max(1, Number(params.get('page') ?? 1))
  const filters = useMemo(() => ({ ...toFilters(params), ...presetFilters }), [params, presetFilters])
  const update = (f: Filters, nq = q, ns = sort) => setParams(fromFilters(f, nq, ns), { replace: true })
  const activeCount = Object.entries(filters).filter(([k, v]) => (Array.isArray(v) ? v.length : !!v) && !(presetFilters && k in presetFilters)).length

  const out = useMemo(() => (ctx ? searchDoctors(q, filters, sort, ctx) : null), [ctx, q, filters, sort])
  const fac = useMemo(() => (ctx ? buildFacets(ctx.doctors) : { languages: [], qualifications: [] }), [ctx])
  if (error) return <ErrorState message={error} />
  if (!ctx || !out) return <Loading label="Loading doctors" />

  const total = out.results.length
  const pages = Math.max(1, Math.ceil(total / SITE.pageSize))
  const cur = Math.min(page, pages)
  const slice = out.results.slice((cur - 1) * SITE.pageSize, cur * SITE.pageSize)
  const interp = out.interpretation
  const goPage = (p: number) => { const n = new URLSearchParams(params); n.set('page', String(p)); setParams(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const relaxed = total === 0 && applyFilters(ctx.doctors, emptyFilters, tax).length > 0

  return (
    <div className="container-x py-8 grid lg:grid-cols-[17rem_1fr] gap-8">
      <aside className={`${showFilters ? 'block' : 'hidden'} lg:block lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-2`}>
        <FilterSidebar filters={filters} onChange={(f) => update(f)} facets={fac} activeCount={activeCount} />
      </aside>
      <section aria-label="Search results">
        <div className="mb-5"><GlobalSearch key={q} variant="bar" initialQuery={q} /></div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p role="status" aria-live="polite" className="text-muted">
            <strong className="text-fg">{total}</strong> doctor{total === 1 ? '' : 's'} found
            {interp.matched.length > 0 && <> · showing <strong className="text-fg">{interp.matched.join(', ')}</strong> specialists</>}
          </p>
          <div className="flex items-center gap-2">
            <button className="btn btn-outline lg:hidden !py-2" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}><SlidersHorizontal size={16} aria-hidden="true" />Filters{activeCount ? ` (${activeCount})` : ''}</button>
            <label htmlFor="sort" className="text-sm text-muted">Sort by</label>
            <select id="sort" className="field !w-auto !py-2" value={sort} onChange={(e) => update(filters, q, e.target.value as Sort)}>
              <option value="relevance">Relevance</option><option value="experience">Experience</option><option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>
        {total === 0 ? (
          <EmptyState title="No doctors match your search" message={relaxed ? 'Try fewer filters, a broader location, or a different spelling. You can also ask our team to help find a specialist.' : 'No doctors are listed yet.'}
            action={<div className="flex gap-3 justify-center flex-wrap"><button className="btn btn-outline" onClick={() => setParams({}, { replace: true })}>Clear search and filters</button><Link className="btn btn-primary" to="/appointment/">Ask us to find a doctor</Link></div>} />
        ) : (
          <ul className="grid sm:grid-cols-2 xl:grid-cols-2 gap-5">{slice.map(({ doc }) => <li key={doc.id}><DoctorCard doctor={doc} /></li>)}</ul>
        )}
        <Pagination page={cur} pages={pages} onChange={goPage} />
      </section>
    </div>
  )
}
