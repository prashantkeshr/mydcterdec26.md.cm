import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, MessageCircle, ShieldCheck } from 'lucide-react'
import { PageHeader, ErrorState, Loading, VerificationBadge } from '@/components/ui'
import ContactSection from '@/components/ContactSection'
import { ABOUT, PRIVACY, TERMS, type Doc } from '@/content/pages'
import { useSeo } from '@/lib/seo'
import { loadAppointmentConfig, loadSources } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { contactLinks } from '@/lib/contact'
import { SITE, VERIFICATION } from '@/config/site'
import { useTax } from '@/context/useTax'
import type { VerificationStatus } from '@/types/schemas'

function DocPage({ doc, path, name, cta = true }: { doc: Doc; path: string; name: string; cta?: boolean }) {
  useSeo({ title: doc.title, description: doc.description, path })
  return (
    <>
      <PageHeader title={doc.title} intro={doc.intro} crumbs={[{ name: 'Home', to: '/' }, { name }]} />
      <div className="container-x py-12 prose-x">{doc.sections.map((s) => <section key={s.h}><h2>{s.h}</h2>{s.p.map((t) => <p key={t}>{t}</p>)}</section>)}
        <p className="hint max-w-[68ch]">{SITE.disclaimer}</p></div>
      {cta && <ContactSection />}
    </>
  )
}
export const AboutPage = () => <DocPage doc={ABOUT} path="/about/" name="About Us" />
export const PrivacyPage = () => <DocPage doc={PRIVACY} path="/privacy-policy/" name="Privacy policy" cta={false} />
export const TermsPage = () => <DocPage doc={TERMS} path="/terms-and-conditions/" name="Terms and conditions" cta={false} />

export function ContactPage() {
  useSeo({ title: 'Contact', description: 'Contact the mydoctar coordination team by appointment request, email or WhatsApp.', path: '/contact/' })
  const cfg = useAsync(loadAppointmentConfig, [])
  const links = cfg.data ? contactLinks(cfg.data, 'Hello, I have a question about mydoctar.') : null
  return (
    <>
      <PageHeader title="Contact us" intro="The quickest way to get help with a doctor or hospital is to send an appointment request. For anything else, email us." crumbs={[{ name: 'Home', to: '/' }, { name: 'Contact' }]} />
      <div className="container-x py-12 grid md:grid-cols-2 gap-6 max-w-4xl">
        <section className="card p-6"><h2 className="text-2xl">Request an appointment</h2><p className="text-muted mt-2">Tell us who you want to see and when. We contact the provider for you.</p><Link to="/appointment/" className="btn btn-primary mt-5">Start a request</Link></section>
        <section className="card p-6"><h2 className="text-2xl">Email and chat</h2><p className="text-muted mt-2">For general questions, profile corrections or doctor enquiries.</p>
          <div className="grid gap-2 mt-5">{links && <a className="btn btn-outline" href={links.email}><Mail size={16} aria-hidden="true" />{cfg.data?.contact.email}</a>}
            {links?.whatsapp && <a className="btn btn-outline" href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>}</div></section>
        <p className="md:col-span-2 text-sm text-muted">Not for emergencies. If you need urgent care, call your local emergency number. Please do not email medical records.</p>
      </div>
    </>
  )
}

export function DataSourcesPage() {
  useSeo({ title: 'How We Source and Verify Data', description: 'Where doctor and hospital information comes from, what each verification label means and how data is kept current.', path: '/data-sources/' })
  const s = useAsync(loadSources, [])
  return (
    <>
      <PageHeader title="How we source and verify data" intro="Trust depends on knowing where information came from and what has actually been checked." crumbs={[{ name: 'Home', to: '/' }, { name: 'Data sources' }]} />
      <div className="container-x py-12 grid gap-12">
        <section aria-labelledby="vl"><h2 id="vl" className="text-2xl mb-5 rule-heading">Verification labels</h2>
          <ul className="grid md:grid-cols-2 gap-4">{(Object.keys(VERIFICATION) as VerificationStatus[]).map((k) => <li key={k} className="card p-5"><VerificationBadge status={k} /><p className="text-sm text-muted mt-2">{VERIFICATION[k].description}</p></li>)}</ul>
          <p className="mt-4 text-sm text-muted max-w-2xl">Labels are applied by a person after a documented check, with the date and method recorded. They are never assigned automatically. AI can assist with extraction and classification but cannot certify credentials.</p></section>
        <section aria-labelledby="src"><h2 id="src" className="text-2xl mb-5 rule-heading">Sources</h2>
          {s.loading ? <Loading /> : s.error ? <ErrorState message={s.error} /> : (
            <div className="overflow-x-auto card"><table className="w-full text-sm min-w-[40rem]"><thead><tr className="text-left text-muted"><th className="p-3">Source</th><th className="p-3">Status</th><th className="p-3">Permitted use</th></tr></thead>
              <tbody>{s.data?.map((x) => <tr key={x.id} className="border-t border-line align-top"><td className="p-3 font-semibold">{x.name}<span className="block font-normal text-muted">{x.notes}</span></td><td className="p-3 capitalize">{x.status}</td><td className="p-3">{x.permittedUse}</td></tr>)}</tbody></table></div>)}</section>
        <section className="prose-x" aria-labelledby="rules"><h2 id="rules" className="!mt-0">Our data rules</h2>
          <ul className="list-disc ml-5 space-y-1.5 max-w-[68ch]"><li>We keep the source and retrieval date of every record.</li><li>We use only authorised APIs, licensed datasets, permitted extraction or information submitted by the doctor.</li><li>We respect robots.txt, copyright, privacy and licensing terms.</li><li>We never merge uncertain identities automatically.</li><li>Photos are shown only with a known source and licence.</li><li>Listings do not imply a partnership with any doctor or hospital.</li></ul></section>
      </div>
    </>
  )
}

export function ClaimProfilePage() {
  useSeo({ title: 'Claim Your Doctor Profile', description: 'Doctors can request to claim and manage their mydoctar profile.', path: '/claim-profile/' })
  const tax = useTax(); const cfg = useAsync(loadAppointmentConfig, [])
  const [v, setV] = useState({ name: '', email: '', profile: '', authority: '', note: '' }); const [done, setDone] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); if (!v.name || !v.email || !cfg.data) return
    const body = `Profile claim request\n\nName: ${v.name}\nEmail: ${v.email}\nProfile URL or name: ${v.profile}\nRegistration authority: ${v.authority}\n\n${v.note}`
    window.location.href = `mailto:${cfg.data.contact.email}?subject=${encodeURIComponent('Profile claim request')}&body=${encodeURIComponent(body)}`; setDone(true)
  }
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value })
  return (
    <>
      <PageHeader title="Doctors: claim your profile" intro="If a profile describes you, you can ask to claim it, correct it or have it removed." crumbs={[{ name: 'Home', to: '/' }, { name: 'Claim a profile' }]} />
      <div className="container-x py-12 grid lg:grid-cols-[1fr_20rem] gap-8">
        <form onSubmit={submit} className="card p-6 grid gap-4" aria-label="Claim a profile">
          <div><label className="label" htmlFor="cl-n">Your full name</label><input id="cl-n" required className="field" value={v.name} onChange={set('name')} /></div>
          <div><label className="label" htmlFor="cl-e">Work email</label><input id="cl-e" required type="email" className="field" value={v.email} onChange={set('email')} /></div>
          <div><label className="label" htmlFor="cl-p">Profile to claim</label><input id="cl-p" list="cl-list" className="field" value={v.profile} onChange={set('profile')} /><datalist id="cl-list">{tax.specialties.length > 0 && null}</datalist></div>
          <div><label className="label" htmlFor="cl-a">Registration authority and jurisdiction</label><input id="cl-a" className="field" value={v.authority} onChange={set('authority')} /></div>
          <div><label className="label" htmlFor="cl-m">Anything else we should know</label><textarea id="cl-m" rows={3} className="field" value={v.note} onChange={set('note')} /></div>
          <button className="btn btn-primary w-fit">Prepare claim request email</button>
          {done && <p role="status" className="text-sm">We opened an email draft. Send it to complete your request.</p>}
        </form>
        <aside className="card p-6 text-sm self-start"><ShieldCheck className="text-brand mb-3" aria-hidden="true" /><h2 className="text-xl mb-2">What happens next</h2>
          <p className="text-muted">Profile claiming is handled manually for now. We check your identity and registration with the relevant authority. Only then is a profile marked <strong>Doctor-claimed</strong>. Self-service claiming with sign-in is planned for a future version.</p></aside>
      </div>
    </>
  )
}
