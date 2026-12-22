import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { NotFound, PageHeader } from '@/components/ui'
import ContactSection from '@/components/ContactSection'
import { SERVICES } from '@/content/services'
import { breadcrumbLd, useSeo } from '@/lib/seo'
import { SITE } from '@/config/site'

export function ServicesPage() {
  useSeo({ title: 'Medical Services and Consultancy', description: 'Appointment assistance, second opinion coordination, international patient support, teleconsultation discovery and hospital selection help.', path: '/services/' })
  return (
    <>
      <PageHeader title="Medical services" intro="We help you find doctors and hospitals and coordinate your requests. We do not provide medical care." crumbs={[{ name: 'Home', to: '/' }, { name: 'Medical Services' }]} />
      <div className="container-x py-10"><ul className="grid md:grid-cols-2 gap-5">{SERVICES.map((s) => (
        <li key={s.slug}><Link to={`/services/${s.slug}/`} className="card card-link p-6 block h-full"><h2 className="text-2xl">{s.title}</h2><p className="mt-2 text-muted">{s.summary}</p><span className="mt-4 inline-block text-brand font-semibold">Learn more</span></Link></li>))}</ul>
        <p className="hint mt-8 max-w-2xl">{SITE.disclaimer}</p></div>
      <ContactSection />
    </>
  )
}
export function ServiceDetailPage({ slug: forced }: { slug?: string }) {
  const p = useParams(); const slug = forced ?? p.slug ?? ''
  const s = SERVICES.find((x) => x.slug === slug)
  useSeo({ title: s?.title ?? 'Service', description: s ? `${s.summary} ${s.intro}`.slice(0, 160) : 'Service', path: `/services/${slug}/`, noindex: !s, jsonLd: s ? [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Medical Services', path: '/services/' }, { name: s.title, path: `/services/${slug}/` }])] : [] })
  if (!s) return <NotFound what="service" />
  return (
    <>
      <PageHeader title={s.title} intro={s.intro} crumbs={[{ name: 'Home', to: '/' }, { name: 'Medical Services', to: '/services/' }, { name: s.title }]}><Link to={s.ctaTo} className="btn btn-primary">{s.cta}</Link></PageHeader>
      <div className="container-x py-12 grid gap-12">
        <ul className="grid md:grid-cols-3 gap-6">{s.points.map((x) => <li key={x.t} className="card p-6"><h2 className="text-xl">{x.t}</h2><p className="mt-2 text-muted text-sm">{x.d}</p></li>)}</ul>
        <section aria-labelledby="how"><h2 id="how" className="text-2xl mb-5 rule-heading">How it works</h2>
          <ol className="grid gap-3 max-w-2xl">{s.steps.map((t, i) => <li key={t} className="flex gap-4 items-start"><span className="font-display text-2xl text-brand w-7">{i + 1}</span><span className="pt-1">{t}</span></li>)}</ol></section>
        <section aria-labelledby="note" className="card p-6 max-w-2xl"><h2 id="note" className="text-xl mb-3">Good to know</h2>
          <ul className="space-y-2 text-sm">{s.notes.map((n) => <li key={n} className="flex gap-2"><Check size={16} className="text-brand mt-0.5 shrink-0" aria-hidden="true" />{n}</li>)}</ul></section>
      </div>
      <ContactSection />
    </>
  )
}
