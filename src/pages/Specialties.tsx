import { Link, useParams } from 'react-router-dom'
import { Breadcrumbs, NotFound, PageHeader, Loading } from '@/components/ui'
import { DoctorCard, HospitalCard, SpecialtyCard } from '@/components/cards'
import ContactSection from '@/components/ContactSection'
import { useTax } from '@/context/useTax'
import { loadDoctorIndex } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { breadcrumbLd, useSeo } from '@/lib/seo'
import { CalendarCheck } from 'lucide-react'

export function SpecialtiesPage() {
  const tax = useTax(); const docs = useAsync(loadDoctorIndex, [])
  useSeo({ title: 'Medical Specialties and Departments', description: 'Explore medical specialties from cardiology to general surgery, with related conditions, procedures, doctors and hospitals.', path: '/specialties/' })
  const n = (id: string) => docs.data?.filter((d) => d.specialtyId === id).length
  return (
    <>
      <PageHeader title="Medical specialties" intro="Choose a department to see subspecialties, related conditions and procedures, and the doctors and hospitals listed." crumbs={[{ name: 'Home', to: '/' }, { name: 'Specialties' }]} />
      <div className="container-x py-10"><ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{tax.specialties.map((s) => <li key={s.id}><SpecialtyCard specialty={s} count={n(s.id)} /></li>)}</ul></div>
      <ContactSection heading="Not sure which specialty you need?" />
    </>
  )
}

const List = ({ title, items, to }: { title: string; items: string[]; to?: (s: string) => string }) => (
  <section className="card p-6"><h2 className="text-xl mb-3">{title}</h2>
    <ul className="flex flex-wrap gap-2">{items.map((i) => <li key={i}>{to ? <Link className="chip hover:border-brand hover:text-brand" to={to(i)}>{i}</Link> : <span className="chip">{i}</span>}</li>)}</ul></section>
)

export function SpecialtyDetailPage() {
  const { slug = '' } = useParams(); const tax = useTax(); const docs = useAsync(loadDoctorIndex, [])
  const s = tax.specialties.find((x) => x.slug === slug)
  useSeo({ title: s ? `${s.name}: Doctors, Conditions and Hospitals` : 'Specialty', description: s ? `${s.description} Find ${s.name.toLowerCase()} doctors and hospitals and request an appointment.` : 'Specialty', path: `/specialties/${slug}/`, noindex: !s,
    jsonLd: s ? [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Specialties', path: '/specialties/' }, { name: s.name, path: `/specialties/${slug}/` }])] : [] })
  if (!s) return <NotFound what="specialty" />
  const subs = tax.subspecialties.filter((x) => x.specialtyId === s.id)
  const doctors = docs.data?.filter((d) => d.specialtyId === s.id) ?? []
  const hospitals = tax.hospitals.filter((h) => h.departments.includes(s.id))
  return (
    <>
      <PageHeader title={s.name} intro={s.description} crumbs={[{ name: 'Home', to: '/' }, { name: 'Specialties', to: '/specialties/' }, { name: s.name }]}>
        <div className="flex gap-3 flex-wrap"><Link to={`/appointment/?specialty=${s.slug}`} className="btn btn-primary"><CalendarCheck size={17} aria-hidden="true" />Request appointment</Link><Link to={`/doctors/?specialty=${s.id}`} className="btn btn-on-navy">Search {s.name.toLowerCase()} doctors</Link></div>
      </PageHeader>
      <div className="container-x py-10 grid gap-6">
        <div className="grid md:grid-cols-2 gap-6">
          <List title="Subspecialties" items={subs.map((x) => x.name)} to={(n) => `/doctors/?specialty=${s.id}&sub=${subs.find((x) => x.name === n)?.id}`} />
          <List title="Related conditions" items={s.conditions} to={(c) => `/doctors/?q=${encodeURIComponent(c)}`} />
          <List title="Related procedures" items={s.procedures} to={(c) => `/doctors/?q=${encodeURIComponent(c)}`} />
          <List title="Also searched as" items={[...s.layTerms, ...s.aliases]} />
        </div>
        <p className="hint">Condition and procedure lists are educational and do not suggest a diagnosis. Speak to a doctor about your own situation.</p>
        <section aria-labelledby="sd"><h2 id="sd" className="text-2xl mb-5 rule-heading">{s.name} doctors</h2>
          {docs.loading ? <Loading /> : doctors.length ? <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{doctors.map((d) => <li key={d.id}><DoctorCard doctor={d} compact /></li>)}</ul> : <p className="text-muted">No {s.name.toLowerCase()} doctors are listed yet.</p>}</section>
        <section aria-labelledby="sh"><h2 id="sh" className="text-2xl mb-5 rule-heading">Hospitals with {s.name.toLowerCase()} departments</h2>
          {hospitals.length ? <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{hospitals.map((h) => <li key={h.id}><HospitalCard hospital={h} /></li>)}</ul> : <p className="text-muted">No hospitals are listed yet.</p>}</section>
        <Breadcrumbs items={[{ name: 'Specialties', to: '/specialties/' }, { name: s.name }]} />
      </div>
      <ContactSection />
    </>
  )
}
