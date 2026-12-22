import { Link } from 'react-router-dom'
import { Building2, CalendarCheck, Check, Clock, GitCompareArrows, Globe2, Info, Mail, MapPin, MessageCircle, Video } from 'lucide-react'
import type { Doctor, DoctorIndex } from '@/types/schemas'
import { useTax } from '@/context/useTax'
import { useApp } from '@/context/AppContext'
import { Avatar, DemoBadge, NotProvided, VerificationBadge } from './ui'
import Timeline, { buildTimeline } from './Timeline'
import { DoctorCard } from './cards'
import { SITE, VERIFICATION } from '@/config/site'
import { fmtDate, join } from '@/lib/format'
import { contactLinks } from '@/lib/contact'
import type { AppointmentConfig } from '@/types/schemas'

const Block = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section aria-labelledby={id} className="card p-6"><h2 id={id} className="text-2xl mb-4">{title}</h2>{children}</section>
)
const Tags = ({ items, empty }: { items: string[]; empty?: string }) => items.length ? <ul className="flex flex-wrap gap-2">{items.map((t) => <li key={t} className="chip">{t}</li>)}</ul> : <NotProvided text={empty} />

export default function DoctorProfile({ d, similar, config }: { d: Doctor; similar: DoctorIndex[]; config: AppConfigLite }) {
  const tax = useTax(); const { compare, toggleCompare } = useApp()
  const spec = tax.specialtyById.get(d.specialtyId)
  const picked = compare.includes(d.id)
  const hospitals = d.hospitalIds.map((id) => tax.hospitalById.get(id)).filter(Boolean)
  const links = contactLinks(config, `Hello, I would like help requesting an appointment with ${d.name}.`)
  const timeline = buildTimeline(d)
  const v = d.verification
  const apptTo = `/appointment/?doctor=${d.slug}`
  return (
    <>
      <header className="bg-navy text-white">
        <div className="container-x py-10 lg:py-12 grid gap-8 lg:grid-cols-[1fr_auto] items-start">
          <div className="flex gap-5 items-start">
            <Avatar name={d.name} size={96} />
            <div>
              <div className="flex flex-wrap gap-3 items-center mb-2 [&_*]:!text-white/90"><VerificationBadge status={v.status} />{d.isDemo && <DemoBadge />}</div>
              <h1 className="text-3xl sm:text-4xl">{d.name}</h1>
              <p className="mt-1 text-white/80 text-lg">{d.title}</p>
              <p className="mt-2 text-white/70">{d.qualifications.map((q) => q.degree).join(' · ')}</p>
              <p className="mt-3 text-white/80 flex items-center gap-2"><MapPin size={16} aria-hidden="true" />{join(tax.cityById.get(d.locations[0]?.cityId)?.name, tax.countryById.get(d.locations[0]?.countryId)?.name)}</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 lg:min-w-60">
            <Link to={apptTo} className="btn btn-primary"><CalendarCheck size={17} aria-hidden="true" />Request appointment</Link>
            <button onClick={() => toggleCompare(d.id)} aria-pressed={picked} className="btn btn-on-navy">{picked ? <Check size={16} /> : <GitCompareArrows size={16} />}{picked ? 'Added to comparison' : 'Add to comparison'}</button>
          </div>
        </div>
      </header>

      <div className="container-x py-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-6 min-w-0">
          {d.isDemo && <p className="card p-4 flex gap-3 text-sm bg-warn-bg text-warn-fg !border-transparent"><Info size={18} className="shrink-0 mt-0.5" aria-hidden="true" /><span>This is a fictional demonstration profile. It shows how a verified profile is laid out and does not describe a real person.</span></p>}

          <Block id="about" title="About">
            <p className="max-w-[68ch]">{d.bio ?? <NotProvided />}</p>
            <dl className="mt-5 grid sm:grid-cols-3 gap-4 text-sm">
              <div><dt className="text-muted">Main specialty</dt><dd className="font-semibold"><Link className="hover:text-brand" to={`/specialties/${spec?.slug}/`}>{spec?.name}</Link></dd></div>
              <div><dt className="text-muted">Experience</dt><dd className="font-semibold">{d.experienceYears != null ? <>{d.experienceYears} years <span className="font-normal text-muted">({d.experienceBasis === 'verified' ? 'verified' : 'not verified'})</span></> : <NotProvided />}</dd></div>
              <div><dt className="text-muted">Gender</dt><dd className="font-semibold capitalize">{d.gender ?? <NotProvided text="Not stated" />}</dd></div>
            </dl>
          </Block>

          <Block id="career" title="Education and career timeline">
            {timeline.length ? <Timeline events={timeline} /> : <NotProvided />}
          </Block>

          <Block id="expertise" title="Expertise and clinical interests">
            <div className="grid gap-5">
              <div><h3 className="font-sans font-semibold text-base mb-2">Subspecialties</h3><Tags items={d.subspecialtyIds.map((id) => tax.subById.get(id)?.name ?? id)} /></div>
              <div><h3 className="font-sans font-semibold text-base mb-2">Conditions commonly managed</h3><Tags items={d.conditions} /></div>
              <div><h3 className="font-sans font-semibold text-base mb-2">Procedures and treatments</h3><Tags items={d.procedures} /></div>
              <div><h3 className="font-sans font-semibold text-base mb-2">Clinical interests</h3><Tags items={d.clinicalInterests} /></div>
            </div>
          </Block>

          <Block id="affil" title="Hospital affiliations and locations">
            {hospitals.length ? (
              <ul className="grid sm:grid-cols-2 gap-3">
                {d.locations.map((l) => { const h = hospitals.find((x) => x!.id === l.hospitalId); return (
                  <li key={l.label} className="border border-line rounded-md p-4">
                    <p className="font-semibold flex gap-2"><Building2 size={17} className="text-brand mt-0.5 shrink-0" aria-hidden="true" />{h ? <Link to={`/hospitals/${h.slug}/`} className="hover:text-brand">{h.name.replace(/^Demo /, '')}</Link> : l.label}</p>
                    <p className="text-sm text-muted mt-1">{l.address ?? 'Address not provided'}</p>
                    <p className="text-sm text-muted">{join(tax.cityById.get(l.cityId)?.name, tax.countryById.get(l.countryId)?.name)}</p>
                    {l.primary && <p className="text-xs text-brand mt-2 font-semibold">Primary location</p>}
                  </li>) })}
              </ul>) : <NotProvided />}
            <p className="hint mt-3">Affiliations are shown as supplied in the record and have not been confirmed with the hospital unless the verification panel says so.</p>
          </Block>

          <Block id="research" title="Research, teaching and recognition">
            <div className="grid gap-5 text-sm">
              <div><h3 className="font-sans font-semibold text-base mb-2">Publications</h3>
                {d.publications.length ? <ul className="space-y-2">{d.publications.map((p) => <li key={p.title}><span className="font-medium">{p.title}</span><span className="text-muted"> — {join(p.venue, p.year?.toString())}</span></li>)}</ul> : <NotProvided />}</div>
              <div><h3 className="font-sans font-semibold text-base mb-2">Teaching</h3>{d.teaching.length ? <ul>{d.teaching.map((t) => <li key={t.role}>{t.role}, {t.institution}</li>)}</ul> : <NotProvided />}</div>
              <div><h3 className="font-sans font-semibold text-base mb-2">Conferences</h3>{d.conferences.length ? <ul>{d.conferences.map((c) => <li key={c.title}>{c.title}{c.role ? `, ${c.role}` : ''}{c.year ? ` (${c.year})` : ''}</li>)}</ul> : <NotProvided />}</div>
              <div><h3 className="font-sans font-semibold text-base mb-2">Professional memberships</h3>{d.memberships.length ? <Tags items={d.memberships} /> : <NotProvided />}</div>
            </div>
          </Block>

          <Block id="consult" title="Consultation information">
            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div><dt className="text-muted flex items-center gap-1.5"><Video size={14} aria-hidden="true" />Consultation types</dt><dd className="font-semibold">{d.consultation.types.map((t) => (t === 'online' ? 'Online' : 'In-person')).join(', ') || <NotProvided />}</dd></div>
              <div><dt className="text-muted flex items-center gap-1.5"><Globe2 size={14} aria-hidden="true" />Languages</dt><dd className="font-semibold">{d.consultation.languages.join(', ') || <NotProvided />}</dd></div>
              <div><dt className="text-muted flex items-center gap-1.5"><Clock size={14} aria-hidden="true" />Fee</dt><dd className="font-semibold">{d.consultation.fee ?? <NotProvided text="Not published. Our team can confirm with the provider." />}</dd></div>
              <div><dt className="text-muted">Availability</dt><dd className="font-semibold">Confirmed by the provider after you send a request</dd></div>
            </dl>
            <p className="hint mt-4">An appointment request is not a confirmed booking. We never display live slots because we do not have access to provider calendars.</p>
          </Block>
        </div>

        <aside className="grid gap-6 content-start lg:sticky lg:top-20 lg:self-start">
          <section className="card p-5" aria-labelledby="verif">
            <h2 id="verif" className="text-xl mb-3">Verification</h2>
            <VerificationBadge status={v.status} />
            <p className="text-sm text-muted mt-2">{VERIFICATION[v.status].description}</p>
            <dl className="text-sm mt-4 space-y-2">
              <div><dt className="text-muted">Verified on</dt><dd>{fmtDate(v.verifiedAt) ?? <NotProvided text="Never verified" />}</dd></div>
              <div><dt className="text-muted">Method</dt><dd>{v.method ?? <NotProvided />}</dd></div>
              {v.notes && <div><dt className="text-muted">Note</dt><dd>{v.notes}</dd></div>}
              <div><dt className="text-muted">Record last updated</dt><dd>{fmtDate(d.updatedAt)}</dd></div>
            </dl>
          </section>
          <section className="card p-5" aria-labelledby="reg">
            <h2 id="reg" className="text-xl mb-3">Registration</h2>
            {d.registrations.map((r) => (
              <dl key={r.authority} className="text-sm space-y-2">
                <div><dt className="text-muted">Authority</dt><dd>{r.authority}</dd></div>
                <div><dt className="text-muted">Jurisdiction</dt><dd>{r.jurisdiction}</dd></div>
                <div><dt className="text-muted">Registration number</dt><dd>{r.numberDisplay === 'public' && r.number ? r.number : <NotProvided text={r.numberDisplay === 'withheld' ? 'Withheld at the doctor’s request' : 'Not collected'} />}</dd></div>
              </dl>
            ))}
            {!d.registrations.length && <NotProvided />}
          </section>
          <section className="card p-5" aria-labelledby="src">
            <h2 id="src" className="text-xl mb-3">Sources</h2>
            <ul className="text-sm space-y-2">{d.sources.map((s) => <li key={s.sourceId}>{s.note}<span className="block text-muted">Retrieved {fmtDate(s.retrievedAt)}</span></li>)}</ul>
            <Link to="/data-sources/" className="text-sm text-brand hover:underline mt-3 inline-block">How we source and verify data</Link>
            {d.imageSource && <p className="hint mt-3">Photo: {d.imageSource.credit} ({d.imageSource.licence})</p>}
          </section>
          <section className="card p-5 border-brand" aria-labelledby="help">
            <h2 id="help" className="text-xl mb-2">Request an appointment</h2>
            <p className="text-sm text-muted mb-4">Tell us your preferences and our team will contact the provider for you.</p>
            <Link to={apptTo} className="btn btn-primary w-full"><CalendarCheck size={16} aria-hidden="true" />Start request</Link>
            <div className="mt-3 grid gap-2">
              {links.whatsapp && <a className="btn btn-outline" href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>}
              <a className="btn btn-outline" href={links.email}><Mail size={16} aria-hidden="true" />Email us</a>
            </div>
          </section>
          <p className="hint">{SITE.disclaimer}</p>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="container-x pb-14" aria-labelledby="similar">
          <h2 id="similar" className="text-2xl mb-6 rule-heading">Similar doctors</h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{similar.map((s) => <li key={s.id}><DoctorCard doctor={s} compact /></li>)}</ul>
        </section>
      )}
    </>
  )
}
type AppConfigLite = Pick<AppointmentConfig, 'contact'>
