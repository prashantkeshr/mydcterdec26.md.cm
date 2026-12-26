import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, FileSearch, Handshake, Languages, Lock, MessageSquareText, Plane, ScanSearch, Search, ShieldCheck, Stethoscope, Video } from 'lucide-react'
import GlobalSearch from '@/components/GlobalSearch'
import CityMap from '@/components/CityMap'
import { GlobeArt, HeroArt } from '@/components/art'
import ContactSection from '@/components/ContactSection'
import { DoctorCard, HospitalCard, SpecialtyCard } from '@/components/cards'
import { Loading, SectionHead, SpecialtyIcon } from '@/components/ui'
import { useTax } from '@/context/useTax'
import { loadArticles, loadDoctorIndex, loadFaqs } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { useSeo, orgLd } from '@/lib/seo'
import { SITE } from '@/config/site'

const POPULAR = ['heart specialist', 'bone doctor', 'brain specialist', 'skin doctor', 'eye doctor', 'child doctor']
const STEPS = [
  { t: 'Search and compare', d: 'Find doctors by specialty, condition, hospital or place. Compare up to three side by side.' },
  { t: 'Send a request', d: 'Choose your preferred doctor, location, consultation type, date and time.' },
  { t: 'We coordinate', d: 'Our team contacts the healthcare provider and handles the back-and-forth.' },
  { t: 'Provider confirms', d: 'You receive confirmation only after the provider has confirmed your appointment.' },
]
const SERVICES = [
  { icon: CalendarCheck, t: 'Appointment assistance', d: 'We request and coordinate your appointment with the provider.', to: '/services/appointment-assistance/' },
  { icon: FileSearch, t: 'Second opinion coordination', d: 'Arrange an independent specialist review of your existing reports.', to: '/services/second-opinion/' },
  { icon: Video, t: 'Teleconsultation discovery', d: 'Find doctors who offer online consultations in your language.', to: '/services/teleconsultation/' },
  { icon: Handshake, t: 'Hospital selection help', d: 'Shortlist hospitals by department, location and facilities.', to: '/services/hospital-selection/' },
  { icon: Plane, t: 'International patient support', d: 'Practical guidance for people seeking care outside their country.', to: '/services/international-patient/' },
]
const WHY = [
  { icon: ShieldCheck, t: 'Verification you can read', d: 'Every profile shows what has been checked, when, and by what method. Unchecked means unchecked.' },
  { icon: ScanSearch, t: 'No invented details', d: 'Missing information is labelled “Not provided”. We never fill gaps or show fake availability.' },
  { icon: MessageSquareText, t: 'A person on your side', d: 'A coordination team handles provider contact, so you are not left chasing replies.' },
  { icon: Lock, t: 'Minimal data', d: 'We ask only what is needed to coordinate a request, and never for medical records up front.' },
]

export default function Home() {
  const tax = useTax()
  useSeo({ title: SITE.name, description: SITE.description, path: '/', jsonLd: [orgLd], demo: true })
  const docs = useAsync(loadDoctorIndex, [])
  const arts = useAsync(loadArticles, [])
  const faqs = useAsync(loadFaqs, [])
  const counts = (key: 'specialtyId' | 'countryId' | 'cityId') => { const m: Record<string, number> = {}; docs.data?.forEach((d) => { m[d[key]] = (m[d[key]] ?? 0) + 1 }); return m }
  const bySpec = counts('specialtyId'), byCountry = counts('countryId'), byCity = counts('cityId')
  const featured = docs.data ? [...new Map(docs.data.map((d) => [d.specialtyId, d])).values()].slice(0, 6) : []
  const popular = ['cardiology', 'neurology', 'orthopaedics', 'oncology', 'dermatology', 'paediatrics', 'ophthalmology', 'gynaecology'].map((id) => tax.specialtyById.get(id)!).filter(Boolean)
  const docCountByHospital = (id: string) => docs.data?.filter((d) => d.hospitalIds.includes(id)).length

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft/60 via-bg to-bg" aria-labelledby="hero-h">
        <div className="container-x relative py-12 lg:py-20 grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
          <div className="hero-rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-surface ring-1 ring-line px-3 py-1 text-sm font-semibold text-brand"><span className="size-2 rounded-full bg-brand" aria-hidden="true" />Global doctor discovery and appointment assistance</p>
            <h1 id="hero-h" className="mt-5 text-4xl sm:text-5xl lg:text-[3.4rem]">Find the right doctor, in the right hospital, wherever you are.</h1>
            <p className="mt-5 text-lg text-muted max-w-xl">Explore detailed professional profiles, compare specialists, and let our coordination team request your appointment.</p>
            <div className="mt-8 shadow-xl shadow-navy/10 rounded-lg"><GlobalSearch /></div>
            <p className="mt-4 text-sm text-muted flex flex-wrap gap-x-4 gap-y-1">Try:
              {POPULAR.map((p) => <Link key={p} className="text-brand underline underline-offset-4 decoration-brand/30 hover:decoration-brand" to={`/doctors/?q=${encodeURIComponent(p)}`}>{p}</Link>)}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/appointment/" className="btn btn-primary"><CalendarCheck size={17} aria-hidden="true" />Request Appointment</Link>
              <Link to="/doctors/" className="btn btn-outline"><Search size={17} aria-hidden="true" />Browse all doctors</Link>
            </div>
          </div>
          <HeroArt className="w-full h-auto max-w-lg mx-auto lg:max-w-none" />
        </div>
      </section>

      <section className="section" aria-labelledby="spec-h"><div className="container-x">
        <SectionHead title="Popular medical specialties" intro="Start from the area of medicine you need." action={<Link className="btn btn-outline" to="/specialties/">All specialties <ArrowRight size={16} aria-hidden="true" /></Link>} />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{popular.map((s) => <li key={s.id}><SpecialtyCard specialty={s} count={bySpec[s.id] ?? 0} /></li>)}</ul>
      </div></section>

      <section className="section bg-surface-2" aria-labelledby="doc-h"><div className="container-x">
        <SectionHead title="Doctors in the directory" intro="A cross-section of listed profiles. Each shows its verification status openly." action={<Link className="btn btn-outline" to="/doctors/">Find doctors <ArrowRight size={16} aria-hidden="true" /></Link>} />
        {docs.loading ? <Loading /> : <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{featured.map((d) => <li key={d.id}><DoctorCard doctor={d} compact /></li>)}</ul>}
      </div></section>

      <section className="section" aria-labelledby="hosp-h"><div className="container-x">
        <SectionHead title="Hospitals and clinics" intro="Multispecialty hospitals, specialty centres, clinics and more." action={<Link className="btn btn-outline" to="/hospitals/">All hospitals <ArrowRight size={16} aria-hidden="true" /></Link>} />
        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{[...tax.hospitals.filter((h) => !h.isDemo && h.hasContact).slice(0, 3), ...tax.hospitals.filter((h) => h.isDemo && ['multispecialty', 'specialty', 'institution'].includes(h.category)).slice(0, 3)].map((h) => <li key={h.id}><HospitalCard hospital={h} doctorCount={docCountByHospital(h.id)} /></li>)}</ul>
      </div></section>

      <section className="section bg-surface-2" aria-labelledby="geo-h"><div className="container-x">
        <SectionHead title="Browse by country" intro="Doctors and hospitals are organised by country, region and city." action={<Link className="btn btn-outline" to="/locations/">All locations <ArrowRight size={16} aria-hidden="true" /></Link>} />
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8 items-start">
          <ul className="grid sm:grid-cols-2 gap-3">{tax.countries.map((c) => (
            <li key={c.id}><Link className="card card-link p-4 flex justify-between items-center" to={`/locations/${c.slug}/`}><span className="font-semibold">{c.name}</span><span className="text-sm text-muted">{byCountry[c.id] ?? 0}</span></Link></li>))}</ul>
          <div className="card p-4 bg-navy text-white overflow-hidden"><CityMap cities={tax.cities} counts={byCity} className="w-full h-auto" /></div>
        </div>
      </div></section>

      <section className="section" aria-labelledby="dept-h"><div className="container-x">
        <SectionHead title="Browse by medical department" />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1">{tax.specialties.map((s) => (
          <li key={s.id}><Link to={`/specialties/${s.slug}/`} className="flex items-center gap-3 py-3 border-b border-line hover:text-brand"><span className="text-brand"><SpecialtyIcon name={s.icon} size={20} /></span>{s.name}<span className="ml-auto text-sm text-muted">{bySpec[s.id] ?? 0}</span></Link></li>))}</ul>
      </div></section>

      <section className="section bg-surface-2" aria-labelledby="how-h"><div className="container-x">
        <SectionHead title="How appointment assistance works" intro="A request is not a booking. Here is exactly what happens." />
        <ol className="grid md:grid-cols-4 gap-6">{STEPS.map((s, i) => (
          <li key={s.t} className="relative card p-6"><span className="size-10 rounded-full bg-brand text-on-brand grid place-items-center font-display text-xl">{i + 1}</span><h3 className="text-xl mt-2">{s.t}</h3><p className="text-muted mt-2 text-sm">{s.d}</p></li>))}</ol>
      </div></section>

      <section className="section" aria-labelledby="svc-h"><div className="container-x">
        <SectionHead title="Our healthcare consultancy services" />
        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{SERVICES.map((s) => (
          <li key={s.t}><Link to={s.to} className="card card-link p-6 block h-full"><span className="size-12 rounded-xl bg-gradient-to-br from-brand-soft to-surface-2 text-brand grid place-items-center ring-1 ring-line"><s.icon size={24} strokeWidth={1.6} aria-hidden="true" /></span><h3 className="text-xl mt-4">{s.t}</h3><p className="text-muted text-sm mt-2">{s.d}</p></Link></li>))}</ul>
      </div></section>

      <section className="bg-navy text-white relative overflow-hidden" aria-labelledby="intl-h"><GlobeArt className="absolute -right-24 -top-10 w-[26rem] opacity-30 pointer-events-none hidden md:block" /><div className="container-x py-16 grid lg:grid-cols-2 gap-10 items-center relative">
        <div><h2 id="intl-h" className="text-3xl sm:text-4xl">Care across borders, explained clearly</h2>
          <p className="mt-4 text-white/80 max-w-xl">Seeking treatment in another country raises practical questions about records, language, travel and follow-up. We help you ask the right ones and coordinate with providers.</p>
          <Link to="/services/international-patient/" className="btn btn-primary mt-6">International patient assistance</Link></div>
        <ul className="grid sm:grid-cols-2 gap-4 text-sm">{[[Languages, 'Doctors filtered by consultation language'], [Stethoscope, 'Teleconsultation options where offered'], [Plane, 'Guidance on preparing to travel for care'], [FileSearch, 'Second opinion coordination']].map(([I, t]) => { const Ic = I as typeof Plane; return (
          <li key={t as string} className="border border-white/20 bg-white/5 backdrop-blur rounded-xl p-4 flex gap-3"><Ic size={20} className="text-[#2dd4bf] shrink-0" aria-hidden="true" />{t as string}</li>) })}</ul>
      </div></section>

      <section className="section" aria-labelledby="why-h"><div className="container-x">
        <SectionHead title="Why people use mydoctar" />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">{WHY.map((w) => (
          <li key={w.t}><span className="size-12 rounded-xl bg-gradient-to-br from-brand-soft to-surface-2 text-brand grid place-items-center ring-1 ring-line"><w.icon size={24} strokeWidth={1.6} aria-hidden="true" /></span><h3 className="text-xl mt-3">{w.t}</h3><p className="text-sm text-muted mt-2">{w.d}</p></li>))}</ul>
      </div></section>

      <section className="section bg-surface-2" aria-labelledby="kb-h"><div className="container-x">
        <SectionHead title="Health Knowledge Centre" intro="Educational guides for choosing doctors, hospitals and care abroad." action={<Link className="btn btn-outline" to="/health-library/">All articles <ArrowRight size={16} aria-hidden="true" /></Link>} />
        {arts.data && <ul className="grid md:grid-cols-3 gap-5">{arts.data.slice(0, 3).map((a) => (
          <li key={a.id}><Link to={`/health-library/${a.slug}/`} className="card card-link p-6 block h-full"><p className="text-sm text-brand font-semibold">{a.category}</p><h3 className="text-xl mt-2">{a.title}</h3><p className="text-sm text-muted mt-2">{a.summary}</p><p className="text-xs text-muted mt-4">{a.readMinutes} min read</p></Link></li>))}</ul>}
      </div></section>

      <section className="section" aria-labelledby="faq-h"><div className="container-x grid lg:grid-cols-[1fr_2fr] gap-10">
        <div className="rule-heading self-start"><h2 id="faq-h" className="text-3xl">Frequently asked questions</h2></div>
        <div className="border-t border-line">{faqs.data?.slice(0, 6).map((f) => (
          <details key={f.question} className="border-b border-line group py-4"><summary className="font-semibold cursor-pointer list-none flex justify-between gap-4">{f.question}<span className="text-brand group-open:rotate-45 transition-transform text-xl leading-none" aria-hidden="true">+</span></summary><p className="mt-3 text-muted max-w-[65ch]">{f.answer}</p></details>))}</div>
      </div></section>

      <ContactSection />
    </>
  )
}
