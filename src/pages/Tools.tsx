import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { GitCompareArrows } from 'lucide-react'
import { EmptyState, ErrorState, Loading, PageHeader } from '@/components/ui'
import AppointmentForm from '@/components/AppointmentForm'
import DoctorComparison from '@/components/DoctorComparison'
import { DoctorCard } from '@/components/cards'
import { useApp } from '@/context/AppContext'
import { loadDoctorIndex, loadDoctorsByIds } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { useSeo } from '@/lib/seo'
import { useSearchContext } from '@/lib/useSearchContext'
import { SITE } from '@/config/site'

export function AppointmentPage() {
  useSeo({ title: 'Request an Appointment', description: 'Send an appointment request. Our team contacts the provider and confirms with you once the provider confirms.', path: '/appointment/' })
  return (
    <>
      <PageHeader title="Request an appointment" intro="Tell us your preferences. This is a request, and your appointment is confirmed only after the provider confirms it." crumbs={[{ name: 'Home', to: '/' }, { name: 'Request Appointment' }]} />
      <div className="container-x py-10"><AppointmentForm /></div>
    </>
  )
}

export function ComparePage() {
  useSeo({ title: 'Compare Doctors', description: `Compare up to ${SITE.compareMax} doctors side by side on qualifications, specialties, affiliations and consultation options.`, path: '/compare/', noindex: true })
  const { compare, toggleCompare, clearCompare } = useApp()
  const docs = useAsync(() => loadDoctorsByIds(compare), [compare.join(',')])
  return (
    <>
      <PageHeader title="Compare doctors" intro={`Compare up to ${SITE.compareMax} doctors on the professional information we hold.`} crumbs={[{ name: 'Home', to: '/' }, { name: 'Compare' }]} />
      <div className="container-x py-10">
        {compare.length === 0 ? <EmptyState title="No doctors selected" message={`Use “Compare” on a doctor card to add up to ${SITE.compareMax} doctors.`} action={<Link to="/doctors/" className="btn btn-primary">Find doctors</Link>} />
          : docs.loading && !docs.data ? <Loading /> : docs.error ? <ErrorState message={docs.error} /> : (
            <><div className="flex justify-between items-center mb-4"><p className="text-muted">{compare.length} of {SITE.compareMax} selected</p><button className="btn btn-outline" onClick={clearCompare}>Clear all</button></div>
              <DoctorComparison doctors={docs.data ?? []} onRemove={toggleCompare} />
              <p className="hint mt-4">Compare facts, not rankings. We do not rate or rank doctors.</p></>)}
      </div>
    </>
  )
}

export function ExpertisePage() {
  useSeo({ title: 'Doctor Expertise Explorer', description: 'Find specialists by the procedures, treatments, conditions and clinical interests they list.', path: '/expertise/' })
  const { data: ctx, loading, error } = useSearchContext(true)
  const [params, setParams] = useSearchParams()
  const [kind, setKind] = useState<'procedures' | 'conditions' | 'interests'>('procedures')
  const sel = params.get('term') ?? ''
  const terms = useMemo(() => {
    const m = new Map<string, number>(); ctx?.doctors.forEach((d) => d[kind].forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)))
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [ctx, kind])
  const matches = ctx?.doctors.filter((d) => d[kind].includes(sel)) ?? []
  return (
    <>
      <PageHeader title="Expertise explorer" intro="Start from a procedure, condition or clinical interest and see which listed doctors work in that area." crumbs={[{ name: 'Home', to: '/' }, { name: 'Expertise explorer' }]} />
      <div className="container-x py-10">
        {loading ? <Loading /> : error ? <ErrorState message={error} /> : (<>
          <div className="flex gap-2 mb-6" role="group" aria-label="Explore by">{(['procedures', 'conditions', 'interests'] as const).map((k) => <button key={k} aria-pressed={kind === k} onClick={() => { setKind(k); setParams({}) }} className={`chip cursor-pointer capitalize ${kind === k ? '!bg-brand !text-on-brand !border-brand' : 'hover:border-brand'}`}>{k === 'interests' ? 'Clinical interests' : k}</button>)}</div>
          <ul className="flex flex-wrap gap-2 mb-10">{terms.map(([t, n]) => <li key={t}><button onClick={() => setParams({ term: t })} aria-pressed={sel === t} className={`chip cursor-pointer ${sel === t ? '!bg-brand !text-on-brand !border-brand' : 'hover:border-brand'}`}>{t} <span className="opacity-70">{n}</span></button></li>)}</ul>
          {sel ? (<section aria-live="polite"><h2 className="text-2xl mb-5 rule-heading">{matches.length} doctor{matches.length === 1 ? '' : 's'} listing “{sel}”</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{matches.map((d) => <li key={d.id}><DoctorCard doctor={d} compact /></li>)}</ul></section>)
            : <p className="text-muted flex items-center gap-2"><GitCompareArrows size={16} aria-hidden="true" />Choose a term above to see matching doctors.</p>}
        </>)}
      </div>
    </>
  )
}
