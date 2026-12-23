import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Breadcrumbs, EmptyState, ErrorState, Loading, NotFound, PageHeader } from '@/components/ui'
import { HospitalGrid } from '@/components/cards'
import HospitalProfile from '@/components/HospitalProfile'
import ContactSection from '@/components/ContactSection'
import { HOSPITAL_CATEGORY_LABEL } from '@/config/site'
import { loadDoctorIndex, loadHospital } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { breadcrumbLd, hospitalLd, useSeo } from '@/lib/seo'
import { useTax } from '@/context/useTax'
import { norm } from '@/lib/search'

export function HospitalsPage() {
  const tax = useTax()
  useSeo({ title: 'Hospitals, Clinics and Medical Institutions', description: 'Browse multispecialty hospitals, specialty hospitals, clinics, diagnostic centres, dental and eye hospitals and rehabilitation centres.', path: '/hospitals/', demo: true })
  const docs = useAsync(loadDoctorIndex, [])
  const [cat, setCat] = useState(''); const [country, setCountry] = useState(''); const [stateId, setStateId] = useState(''); const [q, setQ] = useState('')
  const counts = useMemo(() => { const m: Record<string, number> = {}; docs.data?.forEach((d) => d.hospitalIds.forEach((id) => { m[id] = (m[id] ?? 0) + 1 })); return m }, [docs.data])
  const list = useMemo(() => tax.hospitals.filter((h) => (!cat || h.category === cat) && (!country || h.countryId === country) && (!stateId || h.stateId === stateId) && (!q || norm(h.name + ' ' + (tax.cityById.get(h.cityId)?.name ?? '')).includes(norm(q)))), [tax, cat, country, stateId, q])
  const cats = [...new Set(tax.hospitals.map((h) => h.category))]
  return (
    <>
      <PageHeader title="Hospitals and clinics" intro="Find healthcare institutions by type and location, then see the doctors listed at each." crumbs={[{ name: 'Home', to: '/' }, { name: 'Hospitals' }]} />
      <div className="container-x py-10">
        <form className="grid sm:grid-cols-[1fr_14rem_14rem] gap-3 mb-5" role="search" aria-label="Filter hospitals" onSubmit={(e) => e.preventDefault()}>
          <div><label className="label" htmlFor="hq">Hospital name or city</label><input id="hq" className="field" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div><label className="label" htmlFor="hc">Country</label><select id="hc" className="field" value={country} onChange={(e) => { setCountry(e.target.value); setStateId('') }}><option value="">All countries</option>{tax.countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="label" htmlFor="hs">State / region</label><select id="hs" className="field" value={stateId} onChange={(e) => setStateId(e.target.value)} disabled={!country}><option value="">All</option>{tax.states.filter((s) => s.countryId === country).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        </form>
        <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Hospital type">
          {[['', 'All types'], ...cats.map((c) => [c, HOSPITAL_CATEGORY_LABEL[c]])].map(([v, l]) => (
            <button key={v} onClick={() => setCat(v)} aria-pressed={cat === v} className={`chip cursor-pointer ${cat === v ? '!bg-brand !text-on-brand !border-brand' : 'hover:border-brand'}`}>{l}</button>))}
        </div>
        <p role="status" className="text-muted mb-4">{list.length} result{list.length === 1 ? '' : 's'}</p>
        {list.length ? <HospitalGrid hospitals={list} doctorCounts={counts} />
          : <EmptyState title="No hospitals match" message="Try a different type or location." action={<button className="btn btn-outline" onClick={() => { setCat(''); setCountry(''); setStateId(''); setQ('') }}>Clear filters</button>} />}
      </div>
      <ContactSection heading="Not sure which hospital suits you?" text="Our team can shortlist hospitals by department, location and your preferences." />
    </>
  )
}

export function HospitalDetailPage() {
  const { slug = '' } = useParams(); const tax = useTax()
  const h = useAsync(() => loadHospital(slug), [slug]); const docs = useAsync(loadDoctorIndex, [])
  const hs = h.data
  const city = hs ? tax.cityById.get(hs.address.cityId) : null
  useSeo({ title: hs ? `${hs.name}${city ? `, ${city.name}` : ''}` : 'Hospital', description: hs ? `${hs.name}: departments, facilities and doctors listed${city ? ` in ${city.name}` : ''}. Request an appointment through mydoctar.` : 'Hospital profile',
    path: `/hospitals/${slug}/`, demo: hs ? hs.isDemo || !(hs.contact.phone || hs.contact.website) : undefined, noindex: !hs && !h.loading, jsonLd: hs ? [hospitalLd(hs, tax), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Hospitals', path: '/hospitals/' }, { name: hs.name, path: `/hospitals/${slug}/` }])] : [] })
  if (h.loading || docs.loading) return <Loading />
  if (h.error) return <ErrorState message={h.error} />
  if (!hs) return <NotFound what="hospital" />
  return (
    <>
      <div className="bg-navy text-white"><div className="container-x pt-5 [&_*]:!text-white/70 [&_[aria-current]]:!text-white"><Breadcrumbs items={[{ name: 'Home', to: '/' }, { name: 'Hospitals', to: '/hospitals/' }, { name: hs.name }]} /></div></div>
      <HospitalProfile h={hs} doctors={docs.data?.filter((d) => d.hospitalIds.includes(hs.id)) ?? []} />
    </>
  )
}
