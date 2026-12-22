import { Link, useParams } from 'react-router-dom'
import { Info } from 'lucide-react'
import { Breadcrumbs, Loading, NotFound, PageHeader } from '@/components/ui'
import { DoctorCard, HospitalCard } from '@/components/cards'
import CityMap from '@/components/CityMap'
import ContactSection from '@/components/ContactSection'
import { useTax } from '@/context/useTax'
import { loadDoctorIndex } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { breadcrumbLd, useSeo } from '@/lib/seo'

export function LocationsPage() {
  const tax = useTax(); const docs = useAsync(loadDoctorIndex, [])
  useSeo({ title: 'Doctors and Hospitals by Location', description: 'Browse doctors and hospitals by continent, country, state or province, and city.', path: '/locations/' })
  const dc = (k: 'countryId' | 'cityId', id: string) => docs.data?.filter((d) => d[k] === id).length ?? 0
  const byCity = Object.fromEntries(tax.cities.map((c) => [c.id, dc('cityId', c.id)]))
  return (
    <>
      <PageHeader title="Browse by location" intro="Countries are organised in the way each one actually works: some have states or provinces, others go straight to cities." crumbs={[{ name: 'Home', to: '/' }, { name: 'Locations' }]} />
      <div className="container-x py-10 grid gap-10">
        <div className="card p-4 bg-navy text-white overflow-hidden"><CityMap cities={tax.cities} counts={byCity} className="w-full h-auto" /></div>
        {tax.continents.map((ct) => { const cs = tax.countries.filter((c) => c.continentId === ct.id); return (
          <section key={ct.id} aria-labelledby={`ct-${ct.id}`}>
            <h2 id={`ct-${ct.id}`} className="text-2xl mb-4 rule-heading">{ct.name}</h2>
            {cs.length ? <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{cs.map((c) => (
              <li key={c.id}><Link to={`/locations/${c.slug}/`} className="card card-link p-5 block"><span className="font-semibold text-lg">{c.name}</span>
                <span className="block text-sm text-muted mt-1">{dc('countryId', c.id)} doctors · {tax.hospitals.filter((h) => h.countryId === c.id).length} hospitals</span></Link></li>))}</ul>
              : <p className="text-muted">No listings in this continent yet.</p>}
          </section>) })}
      </div>
      <ContactSection heading="Can’t find your location?" text="Tell us where you need care and we will look for suitable doctors and hospitals." />
    </>
  )
}

export function LocationDetailPage() {
  const { country: cs = '', second, third } = useParams()
  const tax = useTax(); const docs = useAsync(loadDoctorIndex, [])
  const country = tax.countries.find((c) => c.slug === cs)
  const states = country ? tax.states.filter((s) => s.countryId === country.id) : []
  // The second segment is a state where the country has them, otherwise a city.
  const state = second ? states.find((s) => s.slug === second) : undefined
  const city = country && second ? (third ? tax.cities.find((c) => c.countryId === country.id && c.stateId === state?.id && c.slug === third) : state ? undefined : tax.cities.find((c) => c.countryId === country.id && c.slug === second && !c.stateId)) : undefined
  const valid = country && (!second || state || city) && (!third || city)
  const scope = (x: { countryId: string; stateId: string | null; cityId?: string; id?: string }) => (!country || x.countryId === country.id) && (!state || x.stateId === state.id) && (!city || (x.cityId ?? x.id) === city.id)
  const name = city?.name ?? state?.name ?? country?.name ?? ''
  const path = `/locations/${[cs, second, third].filter(Boolean).join('/')}/`
  const crumbs = country ? [{ name: 'Home', to: '/' }, { name: 'Locations', to: '/locations/' }, { name: country.name, to: `/locations/${country.slug}/` }, ...(state ? [{ name: state.name, to: `/locations/${country.slug}/${state.slug}/` }] : []), ...(city ? [{ name: city.name }] : [])] : []
  useSeo({ title: valid ? `Doctors and Hospitals in ${name}` : 'Location', description: valid ? `Find doctors and hospitals in ${name}${country && name !== country.name ? `, ${country.name}` : ''}. Explore specialties and request an appointment.` : 'Location', path, noindex: !valid,
    jsonLd: valid ? [breadcrumbLd(crumbs.map((c) => ({ name: c.name, path: c.to ?? path })))] : [] })
  if (!valid || !country) return <NotFound what="location" />
  if (docs.loading) return <Loading />
  const doctors = (docs.data ?? []).filter((d) => scope({ countryId: d.countryId, stateId: d.stateId, cityId: d.cityId }))
  const hospitals = tax.hospitals.filter((h) => scope({ countryId: h.countryId, stateId: h.stateId, cityId: h.cityId }))
  const children = !state && !city ? (states.length ? states.map((s) => ({ id: s.id, name: s.name, to: `/locations/${cs}/${s.slug}/`, sub: s.type })) : tax.cities.filter((c) => c.countryId === country.id).map((c) => ({ id: c.id, name: c.name, to: `/locations/${cs}/${c.slug}/`, sub: 'City' })))
    : state && !city ? tax.cities.filter((c) => c.stateId === state.id).map((c) => ({ id: c.id, name: c.name, to: `/locations/${cs}/${state.slug}/${c.slug}/`, sub: 'City' })) : []
  const label = !state && !city ? (states.length ? (country.subdivisionLabel ?? 'Regions') : 'Cities') : state && !city ? 'Cities' : ''
  return (
    <>
      <PageHeader title={name} intro={!state && !city ? country.summary : `${doctors.length} doctor${doctors.length === 1 ? '' : 's'} and ${hospitals.length} hospital${hospitals.length === 1 ? '' : 's'} listed${country && name !== country.name ? ` in ${name}, ${country.name}` : ''}.`} crumbs={crumbs} />
      <div className="container-x py-10 grid gap-10">
        {!state && !city && (
          <section className="card p-6" aria-labelledby="cinfo"><h2 id="cinfo" className="text-xl mb-3">Medical information for {country.name}</h2>
            <ul className="list-disc ml-5 space-y-1.5 max-w-[70ch]">{country.medicalNotes.map((n) => <li key={n}>{n}</li>)}</ul>
            <p className="text-sm mt-4"><strong>Regulators:</strong> {country.regulators.join('; ')}</p>
            <p className="hint mt-3 flex gap-2"><Info size={15} className="shrink-0 mt-0.5" aria-hidden="true" />General information only. Rules for medical advertising and teleconsultation vary by country and change over time. Check official sources.</p></section>)}
        {children.length > 0 && (
          <section aria-labelledby="kids"><h2 id="kids" className="text-2xl mb-4 rule-heading">{label}</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{children.map((c) => (
              <li key={c.id}><Link to={c.to} className="card card-link p-4 block"><span className="font-semibold">{c.name}</span><span className="block text-sm text-muted">{c.sub}</span></Link></li>))}</ul></section>)}
        <section aria-labelledby="lh"><h2 id="lh" className="text-2xl mb-4 rule-heading">Hospitals</h2>
          {hospitals.length ? <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{hospitals.map((h) => <li key={h.id}><HospitalCard hospital={h} /></li>)}</ul> : <p className="text-muted">No hospitals are listed here yet.</p>}</section>
        <section aria-labelledby="ld"><div className="flex justify-between items-baseline mb-4"><h2 id="ld" className="text-2xl rule-heading">Doctors</h2>
          {doctors.length > 0 && <Link className="text-brand hover:underline text-sm" to={`/doctors/?country=${country.id}${state ? `&state=${state.id}` : ''}${city ? `&city=${city.id}` : ''}`}>Search and filter these doctors</Link>}</div>
          {doctors.length ? <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{doctors.slice(0, 9).map((d) => <li key={d.id}><DoctorCard doctor={d} compact /></li>)}</ul> : <p className="text-muted">No doctors are listed here yet.</p>}</section>
        <Breadcrumbs items={crumbs} />
      </div>
      <ContactSection />
    </>
  )
}
