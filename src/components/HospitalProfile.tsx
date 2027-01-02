import { Link } from 'react-router-dom'
import { Building2, CalendarCheck, Check, Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { DoctorIndex, Hospital } from '@/types/schemas'
import { useTax } from '@/context/useTax'
import { DemoBadge, NotProvided, SpecialtyIcon } from './ui'
import { DoctorCard } from './cards'
import { HospitalBanner } from './art'
import { HOSPITAL_CATEGORY_LABEL } from '@/config/site'
import { fmtDate, join } from '@/lib/format'

export default function HospitalProfile({ h, doctors }: { h: Hospital; doctors: DoctorIndex[] }) {
  const tax = useTax()
  const city = tax.cityById.get(h.address.cityId), state = h.address.stateId ? tax.stateById.get(h.address.stateId) : null, country = tax.countryById.get(h.address.countryId)
  return (
    <>
      <header className="relative overflow-hidden bg-navy text-white">
        <HospitalBanner seed={h.slug} className="absolute inset-x-0 bottom-0 h-full w-full opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/40" aria-hidden="true" />
        <div className="relative container-x py-10 lg:py-14 grid gap-6 lg:grid-cols-[1fr_auto] items-end">
          <div>
            <p className="text-white/75 text-sm flex gap-3 items-center"><Building2 size={16} aria-hidden="true" />{HOSPITAL_CATEGORY_LABEL[h.category]}{h.isDemo && <DemoBadge />}</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl mt-2 max-w-[24ch]">{h.name}</h1>
            <p className="mt-3 text-white/85 flex gap-2 items-center"><MapPin size={16} aria-hidden="true" />{join(city?.name, state?.name, country?.name)}</p>
          </div>
          <Link to={`/appointment/?hospital=${h.slug}`} className="btn btn-primary"><CalendarCheck size={17} aria-hidden="true" />Request appointment here</Link>
        </div>
      </header>
      <div className="container-x py-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-6 min-w-0">
          <section className="card p-6" aria-labelledby="ov"><h2 id="ov" className="text-2xl mb-3">Overview</h2><p className="max-w-[68ch]">{h.overview}</p></section>
          <section className="card p-6" aria-labelledby="dep"><h2 id="dep" className="text-2xl mb-4">Departments</h2>
            {!h.departments.length && <NotProvided text="Departments have not been verified for this listing." />}
            <ul className="grid sm:grid-cols-2 gap-3">{h.departments.map((id) => { const s = tax.specialtyById.get(id); return s && (
              <li key={id}><Link to={`/specialties/${s.slug}/`} className="flex items-center gap-3 border border-line rounded-md p-3 hover:border-brand"><span className="text-brand"><SpecialtyIcon name={s.icon} size={20} /></span>{s.name}</Link></li>) })}</ul></section>
          <section className="card p-6" aria-labelledby="fac"><h2 id="fac" className="text-2xl mb-4">Facilities</h2>
            {h.facilities.length ? <ul className="grid sm:grid-cols-2 gap-2 text-sm">{h.facilities.map((f) => <li key={f} className="flex gap-2"><Check size={16} className="text-brand mt-0.5 shrink-0" aria-hidden="true" />{f}</li>)}</ul> : <NotProvided />}
            <p className="hint mt-3">Facilities are listed as supplied and are not independently confirmed.</p></section>
          <section className="card p-6" aria-labelledby="acc"><h2 id="acc" className="text-2xl mb-3">Accreditation</h2>
            {h.accreditations.length ? <ul>{h.accreditations.map((a) => <li key={a.name}>{a.name} <span className="text-muted">— checked {fmtDate(a.verifiedAt) ?? 'date not recorded'}</span></li>)}</ul> : <NotProvided text="No accreditation has been verified for this record." />}</section>
        </div>
        <aside className="grid gap-6 content-start">
          <section className="card p-5" aria-labelledby="ct"><h2 id="ct" className="text-xl mb-3">Contact and location</h2>
            <dl className="text-sm space-y-3">
              <div><dt className="text-muted flex gap-1.5 items-center"><MapPin size={14} aria-hidden="true" />Address</dt><dd>{h.address.line && h.address.line !== city?.name ? <>{h.address.line}<br /></> : <><NotProvided text="Street address not provided" /><br /></>}{join(city?.name, state?.name, country?.name)}{h.address.postalCode ? `, ${h.address.postalCode}` : ""}</dd></div>
              <div><dt className="text-muted flex gap-1.5 items-center"><Phone size={14} aria-hidden="true" />Phone</dt><dd>{h.contact.phone ?? <NotProvided />}</dd></div>
              <div><dt className="text-muted flex gap-1.5 items-center"><Mail size={14} aria-hidden="true" />Email</dt><dd>{h.contact.email ?? <NotProvided />}</dd></div>
              <div><dt className="text-muted flex gap-1.5 items-center"><Globe size={14} aria-hidden="true" />Official website</dt><dd>{h.contact.website ? <a className="text-brand underline" href={h.contact.website} rel="noopener noreferrer nofollow" target="_blank">{h.contact.website}</a> : <NotProvided />}</dd></div>
            </dl>
            <p className="hint mt-3">Map-ready: coordinates are stored at {h.geo.precision} precision for a future map view.</p></section>
          <section className="card p-5"><h2 className="text-xl mb-2">Appointment assistance</h2><p className="text-sm text-muted mb-4">We coordinate with the hospital for you. Requests are confirmed only after the hospital confirms.</p><Link to={`/appointment/?hospital=${h.slug}`} className="btn btn-primary w-full">Start request</Link></section>
          <section className="card p-5" aria-labelledby="hsrc"><h2 id="hsrc" className="text-xl mb-2">Sources</h2><ul className="text-sm space-y-2">{h.sources.map((x) => <li key={x.sourceId + x.url}>{x.url ? <a className="text-brand underline" href={x.url} target="_blank" rel="noopener noreferrer">{x.note ?? x.sourceId}</a> : x.note}<span className="block text-muted">Retrieved {fmtDate(x.retrievedAt)}</span></li>)}</ul><Link to="/data-sources/" className="text-sm text-brand hover:underline mt-3 inline-block">How we source data</Link></section>
          <p className="hint">Listing on mydoctar does not imply a partnership with this hospital.</p>
        </aside>
      </div>
      <section className="container-x pb-14" aria-labelledby="hd">
        <h2 id="hd" className="text-2xl mb-6 rule-heading">Doctors listed at this hospital</h2>
        {doctors.length ? <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{doctors.map((d) => <li key={d.id}><DoctorCard doctor={d} compact /></li>)}</ul> : <div className="card p-6"><p className="text-muted">No doctors are listed for this hospital yet. You can still ask our team to find a suitable doctor here.</p><div className="mt-4 flex flex-wrap gap-3"><Link to={`/appointment/?hospital=${h.slug}`} className="btn btn-primary">Request appointment</Link><Link to="/claim-profile/" className="btn btn-outline">Are you a doctor here? List your profile</Link></div></div>}
      </section>
    </>
  )
}
