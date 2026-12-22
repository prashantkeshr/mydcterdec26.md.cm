import { Link } from 'react-router-dom'
import { PageHeader, Loading, NotFound, ErrorState, Breadcrumbs } from '@/components/ui'
import DoctorSearch from '@/components/DoctorSearch'
import DoctorProfile from '@/components/DoctorProfile'
import { useParams } from 'react-router-dom'
import { useEffect } from 'react'
import { loadAppointmentConfig, loadDoctor, loadDoctorIndex } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { breadcrumbLd, physicianLd, useSeo } from '@/lib/seo'
import { useTax } from '@/context/useTax'
import { getRecent, pushRecent, clearRecent } from '@/lib/storage'
import { SITE } from '@/config/site'
import { DoctorCard } from '@/components/cards'
import { useState } from 'react'

export function DoctorsPage() {
  useSeo({ title: 'Find Doctors Worldwide', description: 'Search doctors by name, specialty, condition, treatment, hospital or location. Compare profiles and request an appointment.', path: '/doctors/', demo: true })
  const idx = useAsync(loadDoctorIndex, [])
  const [recent, setRecent] = useState(getRecent())
  const items = (idx.data ?? []).filter((d) => recent.includes(d.slug)).sort((a, b) => recent.indexOf(a.slug) - recent.indexOf(b.slug))
  return (
    <>
      <PageHeader title="Find a doctor" intro="Search by name, specialty, condition, treatment or hospital. Try “heart specialist”, “bone doctor” or a city." crumbs={[{ name: 'Home', to: '/' }, { name: 'Find Doctors' }]} />
      <DoctorSearch />
      {items.length > 0 && (
        <section className="container-x pb-14" aria-labelledby="rv">
          <div className="flex justify-between items-baseline mb-4"><h2 id="rv" className="text-2xl">Recently viewed</h2><button className="text-sm text-brand hover:underline" onClick={() => { clearRecent(); setRecent([]) }}>Clear history</button></div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{items.map((d) => <li key={d.id}><DoctorCard doctor={d} compact /></li>)}</ul>
          <p className="hint mt-3">Stored only in this browser. It never leaves your device.</p>
        </section>
      )}
    </>
  )
}

export function DoctorDetailPage() {
  const { slug = '' } = useParams()
  const tax = useTax()
  const doc = useAsync(() => loadDoctor(slug), [slug])
  const idx = useAsync(loadDoctorIndex, [])
  const cfg = useAsync(loadAppointmentConfig, [])
  const d = doc.data
  const spec = d ? tax.specialtyById.get(d.specialtyId) : null
  const city = d ? tax.cityById.get(d.locations[0]?.cityId) : null
  useSeo({
    title: d ? `${d.name} – ${spec?.name}${city ? ` in ${city.name}` : ''}` : 'Doctor profile',
    description: d ? `${d.name}, ${d.title}${city ? ` in ${city.name}` : ''}. View qualifications, training, hospital affiliations and request an appointment. Verification status: ${d.verification.status.replace('-', ' ')}.` : 'Doctor profile',
    path: `/doctors/${slug}/`, demo: d?.isDemo, noindex: !d && !doc.loading,
    jsonLd: d ? [physicianLd(d, tax), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Doctors', path: '/doctors/' }, { name: d.name, path: `/doctors/${slug}/` }])] : [],
  })
  useEffect(() => { if (d) pushRecent(d.slug, SITE.recentMax) }, [d])
  if (doc.loading || idx.loading || cfg.loading) return <Loading label="Loading profile" />
  if (doc.error) return <ErrorState message={doc.error} />
  if (!d || !cfg.data || !idx.data) return <NotFound what="doctor" />
  const similar = idx.data.filter((x) => x.id !== d.id && x.specialtyId === d.specialtyId).sort((a, b) => Number(b.countryId === d.locations[0]?.countryId) - Number(a.countryId === d.locations[0]?.countryId)).slice(0, 3)
  return (
    <>
      <div className="bg-navy text-white"><div className="container-x pt-5 [&_*]:!text-white/70 [&_[aria-current]]:!text-white"><Breadcrumbs items={[{ name: 'Home', to: '/' }, { name: 'Find Doctors', to: '/doctors/' }, { name: spec?.name ?? 'Specialty', to: `/specialties/${spec?.slug}/` }, { name: d.name }]} /></div></div>
      <DoctorProfile d={d} similar={similar} config={cfg.data} />
    </>
  )
}
