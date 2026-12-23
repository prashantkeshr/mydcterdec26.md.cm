import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Loader2, Mail, MessageCircle } from 'lucide-react'
import { loadAppointmentConfig, loadDoctorIndex } from '@/lib/data'
import { useAsync } from '@/lib/hooks'
import { useTax } from '@/context/useTax'
import { ErrorState, Loading } from './ui'
import LocationSelector from './LocationSelector'
import { contactLinks } from '@/lib/contact'
import type { AppointmentConfig } from '@/types/schemas'

interface Values {
  name: string; email: string; dial: string; mobile: string; country: string; specialty: string; doctor: string; hospital: string
  locCountry: string; stateId: string; cityId: string; consult: string; date: string; time: string; message: string; consent: boolean; website: string
}
type Errors = Partial<Record<keyof Values, string>>
const STEPS = ['Doctor or specialty', 'Hospital or location', 'Consultation', 'Your details']
const ENV_ENDPOINT = import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined
const today = () => new Date().toISOString().slice(0, 10)

function validate(v: Values, cfg: AppointmentConfig): Errors {
  const e: Errors = {}
  if (!v.specialty && !v.doctor) e.specialty = 'Choose a specialty or a doctor so we know who to contact.'
  if (v.name.trim().length < 2) e.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = 'Enter a valid email address, like name@example.com.'
  if (!/^\d{6,14}$/.test(v.mobile.replace(/[\s-]/g, ''))) e.mobile = 'Enter your mobile number using 6 to 14 digits, without the country code.'
  if (!v.country) e.country = 'Select your country.'
  if (v.date && v.date < today()) e.date = 'Choose today or a later date.'
  if (v.message.length > cfg.messageMaxLength) e.message = `Keep your message under ${cfg.messageMaxLength} characters.`
  if (!v.consent) e.consent = 'Please agree to the privacy statement so we can contact you.'
  return e
}
const stepOf = (k: keyof Errors) => (k === 'specialty' || k === 'doctor' ? 0 : k === 'hospital' || k === 'stateId' || k === 'cityId' ? 1 : k === 'consult' ? 2 : 3)

export default function AppointmentForm() {
  const tax = useTax()
  const [params] = useSearchParams()
  const cfg = useAsync(loadAppointmentConfig, [])
  const docs = useAsync(loadDoctorIndex, [])
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'drafted' | 'error'>('idle')
  const [ref, setRef] = useState('')
  const summary = useRef<HTMLDivElement>(null)
  const [v, setV] = useState<Values>({ name: '', email: '', dial: '+91', mobile: '', country: '', specialty: '', doctor: '', hospital: '', locCountry: '', stateId: '', cityId: '', consult: 'either', date: '', time: 'any', message: '', consent: false, website: '' })
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((p) => ({ ...p, [k]: val }))

  // Prefill from links such as /appointment/?doctor=dr-meera-iyer
  useEffect(() => {
    if (!docs.data) return
    const d = docs.data.find((x) => x.slug === params.get('doctor'))
    const h = tax.hospitals.find((x) => x.slug === params.get('hospital'))
    const s = tax.specialties.find((x) => x.slug === params.get('specialty'))
    setV((p) => ({ ...p, doctor: d?.id ?? p.doctor, specialty: d?.specialtyId ?? s?.id ?? p.specialty, hospital: h?.id ?? d?.hospitalIds[0] ?? p.hospital }))
    if (d) setStep(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docs.data])

  const doctorOptions = useMemo(() => (docs.data ?? []).filter((d) => (!v.specialty || d.specialtyId === v.specialty) && (!v.cityId || d.cityId === v.cityId)), [docs.data, v.specialty, v.cityId])
  const hospitalPool = tax.hospitals.filter((h) => (!v.locCountry || h.countryId === v.locCountry) && (!v.cityId || h.cityId === v.cityId) && (!v.stateId || h.stateId === v.stateId) && (!v.specialty || !h.departments.length || h.departments.includes(v.specialty)))
  const hospitalOptions = hospitalPool.length > 150 ? [] : hospitalPool

  if (cfg.loading || docs.loading) return <Loading />
  if (cfg.error || !cfg.data) return <ErrorState message={cfg.error ?? 'Configuration unavailable'} />
  const config = cfg.data
  const endpoint = ENV_ENDPOINT || config.submission.endpoint
  const dialFor = (country: string) => config.countryDialCodes.find(([n]) => n === country)?.[1]

  const buildPayload = () => {
    const doc = docs.data?.find((d) => d.id === v.doctor)
    return {
      reference: ref, submittedAt: new Date().toISOString(), type: 'appointment-request', status: 'requested-not-confirmed',
      patient: { name: v.name.trim(), email: v.email.trim(), mobile: `${v.dial} ${v.mobile.trim()}`, country: v.country },
      preferences: { specialty: tax.specialtyById.get(v.specialty)?.name ?? null, doctor: doc?.name ?? null, hospital: tax.hospitalById.get(v.hospital)?.name ?? null, city: tax.cityById.get(v.cityId)?.name ?? null, consultation: v.consult, date: v.date || null, time: v.time },
      message: v.message.trim() || null, consent: { privacy: true, givenAt: new Date().toISOString() },
    }
  }
  const toText = (p: ReturnType<typeof buildPayload>) => [
    `Appointment request ${p.reference} (not a confirmed booking)`, '', `Name: ${p.patient.name}`, `Email: ${p.patient.email}`, `Mobile: ${p.patient.mobile}`, `Country: ${p.patient.country}`, '',
    `Specialty: ${p.preferences.specialty ?? '-'}`, `Doctor: ${p.preferences.doctor ?? '-'}`, `Hospital: ${p.preferences.hospital ?? '-'}`, `City: ${p.preferences.city ?? '-'}`,
    `Consultation: ${p.preferences.consultation}`, `Preferred date: ${p.preferences.date ?? '-'}`, `Preferred time: ${p.preferences.time}`, '', p.message ?? '',
  ].join('\n')

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (v.website) return // honeypot: bots fill hidden fields
    const errs = validate(v, config)
    setErrors(errs)
    const keys = Object.keys(errs) as (keyof Errors)[]
    if (keys.length) { setStep(Math.min(...keys.map(stepOf))); requestAnimationFrame(() => summary.current?.focus()); return }
    const reference = 'REQ-' + Date.now().toString(36).toUpperCase()
    setRef(reference)
    const payload = { ...buildPayload(), reference }
    if (!endpoint) {
      window.location.href = `mailto:${config.contact.email}?subject=${encodeURIComponent('Appointment request ' + reference)}&body=${encodeURIComponent(toText(payload))}`
      setStatus('drafted'); return
    }
    setStatus('sending')
    try {
      const res = await fetch(endpoint, { method: config.submission.method, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('sent')
    } catch { setStatus('error') }
  }

  if (status === 'sent' || status === 'drafted') {
    return (
      <div className="card p-8 max-w-2xl" role="status">
        <CheckCircle2 className="text-brand mb-3" size={32} aria-hidden="true" />
        <h2 className="text-2xl">{status === 'sent' ? 'Request received' : 'Your email draft is ready'}</h2>
        <p className="mt-3">{status === 'sent' ? <>We have sent your request to our coordination team. Your reference is <strong>{ref}</strong>.</> : <>We opened an email draft addressed to our team. <strong>Send it to complete your request.</strong> Your reference is <strong>{ref}</strong>.</>}</p>
        <div className="mt-5 p-4 bg-brand-soft rounded-md text-sm"><strong>This is a request, not a confirmed appointment.</strong> Our team will contact the healthcare provider and then email you. Your appointment is confirmed only after the provider confirms it.</div>
        <p className="mt-4 text-sm text-muted">Please do not send medical records by email or chat. If we need them we will explain how to share them securely. In an emergency, contact your local emergency services.</p>
        <Link to="/" className="btn btn-outline mt-6">Back to home</Link>
      </div>
    )
  }

  const err = (k: keyof Values) => errors[k]
  const f = (k: keyof Values) => ({ id: `ap-${k}`, 'aria-invalid': err(k) ? true : undefined, 'aria-describedby': err(k) ? `ap-${k}-e` : undefined })
  const E = ({ k }: { k: keyof Values }) => (err(k) ? <p id={`ap-${k}-e`} className="text-sm text-[#c0392b] dark:text-[#ff8a7a] mt-1">{err(k)}</p> : null)
  const links = contactLinks(config, 'Hello, I would like help with a doctor appointment request.')
  const errList = Object.entries(errors)

  return (
    <form onSubmit={submit} noValidate className="grid lg:grid-cols-[1fr_18rem] gap-8" aria-label="Appointment request">
      <div className="card p-6 sm:p-8">
        <ol className="flex gap-2 mb-8 text-sm" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1"><button type="button" onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined} className={`w-full text-left pb-2 border-b-2 ${i === step ? 'border-brand text-fg font-semibold' : i < step ? 'border-brand/50 text-muted' : 'border-line text-muted'}`}>
              <span className="block text-xs">Step {i + 1}</span><span className="hidden sm:block">{s}</span></button></li>
          ))}
        </ol>
        {errList.length > 0 && (
          <div ref={summary} tabIndex={-1} role="alert" className="mb-6 p-4 border border-[#c0392b] rounded-md text-sm">
            <p className="font-semibold flex gap-2 items-center"><AlertTriangle size={16} aria-hidden="true" />Please fix {errList.length === 1 ? 'this problem' : `these ${errList.length} problems`}:</p>
            <ul className="list-disc ml-6 mt-1">{errList.map(([k, m]) => <li key={k}><a className="underline" href={`#ap-${k}`} onClick={() => setStep(stepOf(k as keyof Errors))}>{m}</a></li>)}</ul>
          </div>
        )}
        {status === 'error' && (
          <div role="alert" className="mb-6 p-4 border border-[#c0392b] rounded-md text-sm">
            <p className="font-semibold">We couldn’t send your request.</p>
            <p>Check your connection and try again. If it keeps failing, email us at <a className="underline" href={links.email}>{config.contact.email}</a>. Your details are still here.</p>
          </div>
        )}

        <fieldset className={step === 0 ? 'grid gap-5' : 'hidden'} disabled={step !== 0}>
          <legend className="text-xl font-display mb-1">Who would you like to see?</legend>
          <div><label className="label" htmlFor="ap-specialty">Specialty</label>
            <select {...f('specialty')} className="field" value={v.specialty} onChange={(e) => { set('specialty', e.target.value); set('doctor', '') }}>
              <option value="">Select a specialty</option>{tax.specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><E k="specialty" /></div>
          <div><label className="label" htmlFor="ap-doctor">Preferred doctor <span className="font-normal text-muted">(optional)</span></label>
            <select {...f('doctor')} className="field" value={v.doctor} onChange={(e) => { const d = docs.data?.find((x) => x.id === e.target.value); set('doctor', e.target.value); if (d) { set('specialty', d.specialtyId); if (!v.hospital) set('hospital', d.hospitalIds[0]) } }}>
              <option value="">No preference, help me choose</option>{doctorOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
            <p className="hint mt-1">Not sure? Leave this blank and our team will suggest suitable doctors.</p></div>
        </fieldset>

        <fieldset className={step === 1 ? 'grid gap-5' : 'hidden'} disabled={step !== 1}>
          <legend className="text-xl font-display mb-1">Where would you like to be seen?</legend>
          <LocationSelector idPrefix="ap" countryId={v.locCountry} stateId={v.stateId} cityId={v.cityId}
            onChange={(l) => { set('locCountry', l.countryId); set('stateId', l.stateId); set('cityId', l.cityId); if (v.hospital && tax.hospitalById.get(v.hospital)?.countryId !== l.countryId) set('hospital', '') }} />
          <div><label className="label" htmlFor="ap-hospital">Preferred hospital <span className="font-normal text-muted">(optional)</span></label>
            <select {...f('hospital')} className="field" value={v.hospital} onChange={(e) => set('hospital', e.target.value)}>
              <option value="">{hospitalPool.length > 150 ? 'Choose a city first to see hospitals' : 'No preference'}</option>{(v.hospital && !hospitalOptions.some((h) => h.id === v.hospital) && tax.hospitalById.get(v.hospital) ? [tax.hospitalById.get(v.hospital)!, ...hospitalOptions] : hospitalOptions).map((h) => <option key={h.id} value={h.id}>{h.name.replace(/^Demo /, '')}</option>)}</select></div>
        </fieldset>

        <fieldset className={step === 2 ? 'grid gap-5' : 'hidden'} disabled={step !== 2}>
          <legend className="text-xl font-display mb-1">How would you like to consult?</legend>
          <div role="radiogroup" aria-label="Consultation type" className="grid gap-2">
            {config.consultationTypes.map((c) => (
              <label key={c.id} className="flex items-center gap-3 border border-line rounded-md p-3 cursor-pointer has-[:checked]:border-brand has-[:checked]:bg-brand-soft"><input type="radio" name="consult" checked={v.consult === c.id} onChange={() => set('consult', c.id)} className="accent-[var(--brand)]" />{c.label}</label>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label" htmlFor="ap-date">Preferred date <span className="font-normal text-muted">(optional)</span></label><input {...f('date')} type="date" min={today()} className="field" value={v.date} onChange={(e) => set('date', e.target.value)} /><E k="date" /></div>
            <div><label className="label" htmlFor="ap-time">Preferred time</label>
              <select {...f('time')} className="field" value={v.time} onChange={(e) => set('time', e.target.value)}>{config.timePreferences.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></div>
          </div>
          <p className="hint">These are preferences only. We do not have live availability, so the provider will confirm what is possible.</p>
        </fieldset>

        <fieldset className={step === 3 ? 'grid gap-5' : 'hidden'} disabled={step !== 3}>
          <legend className="text-xl font-display mb-1">Your details</legend>
          <div><label className="label" htmlFor="ap-name">Patient name</label><input {...f('name')} className="field" autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} /><E k="name" /></div>
          <div><label className="label" htmlFor="ap-email">Email</label><input {...f('email')} type="email" className="field" autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} /><E k="email" /></div>
          <div><label className="label" htmlFor="ap-country">Country you live in</label>
            <select {...f('country')} className="field" value={v.country} autoComplete="country-name" onChange={(e) => { set('country', e.target.value); const d = dialFor(e.target.value); if (d && d !== '+') set('dial', d) }}>
              <option value="">Select a country</option>{config.countryDialCodes.map(([n]) => <option key={n}>{n}</option>)}</select><E k="country" /></div>
          <div><label className="label" htmlFor="ap-mobile">Mobile number</label>
            <div className="grid grid-cols-[6.5rem_1fr] gap-2">
              <div><label className="sr-only" htmlFor="ap-dial">Country code</label><input id="ap-dial" className="field" value={v.dial} inputMode="tel" onChange={(e) => set('dial', e.target.value)} /></div>
              <input {...f('mobile')} type="tel" inputMode="tel" autoComplete="tel-national" className="field" value={v.mobile} onChange={(e) => set('mobile', e.target.value)} />
            </div><E k="mobile" /></div>
          <div><label className="label" htmlFor="ap-message">Short message <span className="font-normal text-muted">(optional)</span></label>
            <textarea {...f('message')} rows={4} className="field" maxLength={config.messageMaxLength + 50} value={v.message} onChange={(e) => set('message', e.target.value)} aria-describedby="ap-message-h" />
            <p id="ap-message-h" className="hint mt-1">{v.message.length}/{config.messageMaxLength}. Please do not include medical records or sensitive health details.</p><E k="message" /></div>
          <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website', e.target.value)} /></label></div>
          <div><label className="flex gap-3 items-start text-sm cursor-pointer"><input {...f('consent')} type="checkbox" className="mt-1 size-4 accent-[var(--brand)]" checked={v.consent} onChange={(e) => set('consent', e.target.checked)} />
            <span>I agree that mydoctar may use these details to contact me and the healthcare provider about this request, as described in the <Link to="/privacy-policy/" className="underline" target="_blank">privacy policy</Link>.</span></label><E k="consent" /></div>
        </fieldset>

        <div className="mt-8 flex justify-between gap-3">
          <button type="button" className="btn btn-outline" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</button>
          {step < STEPS.length - 1
            ? <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}>Continue</button>
            : <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>{status === 'sending' ? <><Loader2 className="animate-spin" size={16} aria-hidden="true" />Sending…</> : 'Send appointment request'}</button>}
        </div>
      </div>

      <aside className="grid gap-4 content-start text-sm">
        <div className="card p-5"><h2 className="text-lg mb-2">What happens next</h2>
          <ol className="list-decimal ml-5 space-y-1.5 text-muted"><li>You send this request.</li><li>We contact the doctor’s team.</li><li>The provider confirms or suggests another time.</li><li>We email you. Only then is it confirmed.</li></ol></div>
        {!endpoint && <p className="card p-4 bg-warn-bg text-warn-fg !border-transparent">Direct submission isn’t connected yet. Sending will open an email draft for you to send. See the README to connect a form service.</p>}
        <div className="card p-5"><h2 className="text-lg mb-2">Prefer to talk?</h2>
          <div className="grid gap-2">
            {links.whatsapp && <a className="btn btn-outline" href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>}
            <a className="btn btn-outline" href={links.email}><Mail size={16} aria-hidden="true" />Email us</a></div></div>
        <p className="hint">This is not an emergency service. If you need urgent care, call your local emergency number.</p>
      </aside>
    </form>
  )
}
