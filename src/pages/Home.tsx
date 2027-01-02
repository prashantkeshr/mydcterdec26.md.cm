import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, FileSearch, Languages, Plane, Stethoscope } from 'lucide-react'
import GlobalSearch from '@/components/GlobalSearch'
import CityMap from '@/components/CityMap'
import ContactSection from '@/components/ContactSection'
import { GlobeArt, HeroArt } from '@/components/art'
import { DoctorCard, HospitalCard, SpecialtyCard } from '@/components/cards'
import { Loading, SectionHead, SpecialtyIcon } from '@/components/ui'
import { useTax } from '@/context/useTax'
import { loadArticles, loadDoctorIndex, loadFaqs } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { useSeo, orgLd } from '@/lib/seo'
import { SITE } from '@/config/site'

const POPULAR = ['heart specialist', 'bone doctor', 'brain specialist', 'skin doctor', 'eye doctor', 'child doctor']
const STEPS = [
  { t: 'Search and compare', d: 'Find doctors by specialty, condition, hospital or place, and compare up to three side by side.' },
  { t: 'Send a request', d: 'Tell us the doctor, place, type of consultation and the dates that suit you.' },
  { t: 'We coordinate', d: 'We contact the provider for you and handle the back-and-forth.' },
  { t: 'The provider confirms', d: 'You hear from us as confirmed only once the provider has confirmed.' },
]
const SERVICES = [
  { t: 'Appointment assistance', d: 'We request and coordinate your appointment with the provider.', to: '/services/appointment-assistance/' },
  { t: 'Second opinion coordination', d: 'An independent specialist review of the reports you already have.', to: '/services/second-opinion/' },
  { t: 'Teleconsultation discovery', d: 'Doctors who consult online, in the language you are comfortable in.', to: '/services/teleconsultation/' },
  { t: 'Hospital selection help', d: 'A shortlist by department, location and facilities.', to: '/services/hospital-selection/' },
  { t: 'International patient support', d: 'Practical guidance if you are travelling for care.', to: '/services/international-patient/' },
]
const WHY = [
  { t: 'Verification you can read', d: 'Every profile says what has been checked, when, and how. If nothing has been checked, it says that instead.' },
  { t: 'Nothing invented', d: 'Where we do not know something, the page says “Not provided”. We do not fill gaps, and we never show made-up availability.' },
  { t: 'A person on your side', d: 'Our coordination team contacts providers for you, so you are not left chasing replies.' },
  { t: 'Only what is needed', d: 'We ask for what a request needs and nothing more. We never ask for medical records up front.' },
]

export default function Home() {
  const tax = useTax()
  useSeo({ title: SITE.name, description: SITE.description, path: '/', jsonLd: [orgLd], demo: true })
  const docs = useAsync(loadDoctorIndex, [])
  const arts = useAsync(loadArticles, [])
  const faqs = useAsync(loadFaqs, [])
  const counts = (key: 'specialtyId' | 'countryId' | 'cityId') => { const m: Record<string, number> = {}; docs.data?.forEach((d) => { m[d[key]] = (m[d[key]] ?? 0) + 1 }); return m }
  const bySpec = counts('specialtyId'), byCountry = counts('countryId'), byCity = counts('cityId')
  const real = docs.data?.filter((d) => !d.isDemo) ?? []
  const realByCity: Record<string, number> = {}; real.forEach((d) => { realByCity[d.cityId] = (realByCity[d.cityId] ?? 0) + 1 })
  const liveCities = tax.cities.filter((c) => realByCity[c.id]).sort((a, b) => realByCity[b.id] - realByCity[a.id])
  const featured = docs.data ? [...new Map(docs.data.map((d) => [d.specialtyId, d])).values()].slice(0, 6) : []
  const popular = ['cardiology', 'neurology', 'orthopaedics', 'oncology', 'dermatology', 'paediatrics', 'ophthalmology', 'gynaecology'].map((id) => tax.specialtyById.get(id)!).filter(Boolean)
  const docCountByHospital = (id: string) => docs.data?.filter((d) => d.hospitalIds.includes(id)).length

  return (
    <>
      <section className="grain bg-gradient-to-br from-brand-soft via-bg to-accent-soft/50 pb-14 lg:pb-20" aria-labelledby="hero-h">
        <div className="container-x py-12 lg:py-20 grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-14 items-center">
          <div className="hero-rise">
            <h1 id="hero-h" className="text-[2.6rem] sm:text-5xl lg:text-[3.6rem]">Find the right doctor, in the right hospital, wherever you are.</h1>
            <p className="mt-6 text-lg text-muted max-w-xl">
              {real.length > 0
                ? <>We have started in Jharkhand, with {real.length} doctors listed from their own hospitals’ pages. Each profile shows where its information came from, and what nobody has checked yet.</>
                : <>Explore professional profiles, compare specialists, and let our coordination team request your appointment.</>}
            </p>
            <div className="mt-8"><GlobalSearch /></div>
            <p className="mt-4 text-sm text-muted flex flex-wrap gap-x-4 gap-y-1">Try:
              {POPULAR.map((p) => <Link key={p} className="text-fg underline underline-offset-4 decoration-line hover:decoration-brand" to={`/doctors/?q=${encodeURIComponent(p)}`}>{p}</Link>)}</p>
            {liveCities.length > 0 && (
              <div className="mt-8 pt-5 border-t border-line max-w-xl">
                <p className="text-sm text-muted mb-2">Browse Jharkhand by city</p>
                <ul className="flex flex-wrap gap-x-5 gap-y-1.5 font-display text-lg">
                  {liveCities.map((c) => <li key={c.id}><Link className="hover:text-brand" to={`/locations/india/jharkhand/${c.slug}/`}>{c.name}<sup className="ml-0.5 text-xs font-sans text-muted">{realByCity[c.id]}</sup></Link></li>)}
                </ul>
              </div>
            )}
          </div>
          <HeroArt className="w-full h-auto max-w-md mx-auto lg:max-w-none" />
        </div>
      </section>

      <section className="relative z-10 -mt-10 lg:-mt-14" aria-label="The directory at a glance"><div className="container-x">
        <dl className="card grid grid-cols-2 lg:grid-cols-4 gap-y-6 p-6 lg:p-8 shadow-[0_24px_48px_-28px_rgba(10,42,79,.45)]">
          {[[real.length, 'Doctors listed'], [tax.hospitals.filter((h) => !h.isDemo).length, 'Hospitals and clinics'], [liveCities.length, 'Jharkhand cities covered'], [tax.specialties.length, 'Medical specialties']].map(([n, l], i) => (
            <div key={l as string} className={`px-4 lg:px-8 ${i > 0 ? 'lg:border-l border-line' : ''} ${i % 2 ? 'border-l border-line' : ''}`}><dd className="font-display text-4xl lg:text-5xl text-brand">{(n as number).toLocaleString('en-IN')}</dd><dt className="text-sm text-muted mt-1">{l as string}</dt></div>))}
        </dl>
      </div></section>

      <section className="section" aria-labelledby="spec-h"><div className="container-x">
        <SectionHead title="Popular medical specialties" intro="Start from the area of medicine you need." action={<Link className="btn btn-outline" to="/specialties/">All specialties <ArrowRight size={16} aria-hidden="true" /></Link>} />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{popular.map((s) => <li key={s.id}><SpecialtyCard specialty={s} count={bySpec[s.id] ?? 0} /></li>)}</ul>
      </div></section>

      <section className="section bg-surface-2/60 border-y border-line" aria-labelledby="doc-h"><div className="container-x">
        <SectionHead title="Doctors in the directory" intro="A cross-section of listed profiles. Each one shows its verification status openly." action={<Link className="btn btn-outline" to="/doctors/">Find doctors <ArrowRight size={16} aria-hidden="true" /></Link>} />
        {docs.loading ? <Loading /> : <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{featured.map((d) => <li key={d.id}><DoctorCard doctor={d} compact /></li>)}</ul>}
      </div></section>

      <section className="section" aria-labelledby="hosp-h"><div className="container-x">
        <SectionHead title="Hospitals and clinics" intro="Multispecialty hospitals, specialty centres, clinics and more." action={<Link className="btn btn-outline" to="/hospitals/">All hospitals <ArrowRight size={16} aria-hidden="true" /></Link>} />
        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{[...tax.hospitals.filter((h) => !h.isDemo && h.hasContact).slice(0, 3), ...tax.hospitals.filter((h) => h.isDemo && ['multispecialty', 'specialty', 'institution'].includes(h.category)).slice(0, 3)].map((h) => <li key={h.id}><HospitalCard hospital={h} doctorCount={docCountByHospital(h.id)} /></li>)}</ul>
      </div></section>

      <section className="section bg-surface-2/60 border-y border-line" aria-labelledby="geo-h"><div className="container-x">
        <SectionHead title="Browse by country" intro="Doctors and hospitals are organised by country, region and city." action={<Link className="btn btn-outline" to="/locations/">All locations <ArrowRight size={16} aria-hidden="true" /></Link>} />
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8 items-start">
          <ul className="border-t border-line">{tax.countries.map((c) => (
            <li key={c.id}><Link className="flex justify-between items-baseline py-3.5 border-b border-line hover:text-brand group" to={`/locations/${c.slug}/`}><span className="font-display text-xl">{c.name}</span><span className="text-sm text-muted flex items-center gap-2">{byCountry[c.id] ?? 0} listed<ArrowUpRight size={15} className="opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" /></span></Link></li>))}</ul>
          <div className="rounded-xl p-4 bg-navy text-white overflow-hidden"><CityMap cities={tax.cities} counts={byCity} className="w-full h-auto" /></div>
        </div>
      </div></section>

      <section className="section" aria-labelledby="dept-h"><div className="container-x">
        <SectionHead title="Browse by medical department" />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10">{tax.specialties.map((s) => (
          <li key={s.id}><Link to={`/specialties/${s.slug}/`} className="flex items-center gap-3 py-3.5 border-b border-line hover:text-brand"><span className="text-brand"><SpecialtyIcon name={s.icon} size={19} /></span>{s.name}<span className="ml-auto text-sm text-muted">{bySpec[s.id] ?? 0}</span></Link></li>))}</ul>
      </div></section>

      <section className="section bg-surface-2/60 border-y border-line" aria-labelledby="how-h"><div className="container-x">
        <SectionHead title="How appointment assistance works" intro="A request is not a booking. This is exactly what happens." />
        <ol className="grid md:grid-cols-4 gap-x-8 gap-y-8">{STEPS.map((s, i) => (
          <li key={s.t} className="border-t-2 border-fg pt-4"><span className="font-display text-3xl text-brand">{i + 1}</span><h3 className="text-xl mt-3">{s.t}</h3><p className="text-muted mt-2 text-sm">{s.d}</p></li>))}</ol>
      </div></section>

      <section className="section" aria-labelledby="svc-h"><div className="container-x">
        <SectionHead title="Our healthcare consultancy services" />
        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10">{SERVICES.map((s) => (
          <li key={s.t}><Link to={s.to} className="group block py-6 border-b border-line"><h3 className="text-xl flex items-start justify-between gap-3 group-hover:text-brand">{s.t}<ArrowUpRight size={18} className="mt-1 shrink-0 text-muted group-hover:text-brand" aria-hidden="true" /></h3><p className="text-muted text-sm mt-2">{s.d}</p></Link></li>))}</ul>
      </div></section>

      <section className="grain bg-navy text-white relative overflow-hidden" aria-labelledby="intl-h"><GlobeArt className="absolute -right-20 -top-16 w-[28rem] opacity-60 pointer-events-none hidden md:block" /><div className="container-x py-16 grid lg:grid-cols-2 gap-10 items-center relative">
        <div><h2 id="intl-h" className="text-3xl sm:text-4xl">Care across borders, explained clearly</h2>
          <p className="mt-4 text-white/80 max-w-xl">Seeking treatment in another country raises practical questions about records, language, travel and follow-up. We help you ask the right ones and coordinate with providers.</p>
          <Link to="/services/international-patient/" className="btn btn-primary mt-6">International patient assistance</Link></div>
        <ul className="text-sm border-t border-white/20">{[[Languages, 'Doctors filtered by consultation language'], [Stethoscope, 'Teleconsultation options where offered'], [Plane, 'Guidance on preparing to travel for care'], [FileSearch, 'Second opinion coordination']].map(([I, t]) => { const Ic = I as typeof Plane; return (
          <li key={t as string} className="border-b border-white/20 py-4 flex gap-3 items-center"><Ic size={19} className="text-[#5fd3c2] shrink-0" aria-hidden="true" />{t as string}</li>) })}</ul>
      </div></section>

      <section className="section" aria-labelledby="why-h"><div className="container-x grid lg:grid-cols-[1fr_2fr] gap-10">
        <h2 id="why-h" className="text-3xl sm:text-4xl self-start">Why people use mydoctar</h2>
        <dl className="border-t border-line">{WHY.map((w) => (
          <div key={w.t} className="grid sm:grid-cols-[14rem_1fr] gap-x-8 gap-y-1 py-5 border-b border-line"><dt className="font-display text-xl">{w.t}</dt><dd className="text-muted">{w.d}</dd></div>))}</dl>
      </div></section>

      <section className="section bg-surface-2/60 border-y border-line" aria-labelledby="kb-h"><div className="container-x">
        <SectionHead title="Health Knowledge Centre" intro="Educational guides for choosing doctors, hospitals and care abroad." action={<Link className="btn btn-outline" to="/health-library/">All articles <ArrowRight size={16} aria-hidden="true" /></Link>} />
        {arts.data && <ul className="grid md:grid-cols-3 gap-5">{arts.data.slice(0, 3).map((a) => (
          <li key={a.id}><Link to={`/health-library/${a.slug}/`} className="card card-link p-6 block h-full"><p className="text-sm text-brand font-semibold">{a.category}</p><h3 className="text-xl mt-2">{a.title}</h3><p className="text-sm text-muted mt-2">{a.summary}</p><p className="text-xs text-muted mt-4">{a.readMinutes} min read</p></Link></li>))}</ul>}
      </div></section>

      <section className="section" aria-labelledby="faq-h"><div className="container-x grid lg:grid-cols-[1fr_2fr] gap-10">
        <h2 id="faq-h" className="text-3xl sm:text-4xl self-start">Frequently asked questions</h2>
        <div className="border-t border-line">{faqs.data?.slice(0, 6).map((f) => (
          <details key={f.question} className="border-b border-line group py-4"><summary className="font-semibold cursor-pointer list-none flex justify-between gap-4">{f.question}<span className="text-brand group-open:rotate-45 transition-transform text-xl leading-none" aria-hidden="true">+</span></summary><p className="mt-3 text-muted max-w-[65ch]">{f.answer}</p></details>))}</div>
      </div></section>

      <ContactSection />
    </>
  )
}
